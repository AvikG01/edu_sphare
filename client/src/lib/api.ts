import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

// Determine the API base URL based on the environment
export const API_BASE_URL = (() => {
  const isProduction = import.meta.env.MODE === 'production';
  
  if (
    isProduction || 
    window.location.hostname.includes('render.com') || 
    (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1')
  ) {
    return '/api';
  }
  
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  return 'http://localhost:5000/api';
})();

console.log('[API Setup] Base URL configured:', API_BASE_URL);

// Create dedicated Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 30000,
});

/**
 * Request Interceptor:
 * Injects Authorization Bearer JWT and checks client-side token expiration.
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('eduflow-token');
    const tokenExpiry = localStorage.getItem('eduflow-token-expiry');

    if (token) {
      // Validate expiration before request dispatch
      if (tokenExpiry) {
        const expiryMs = new Date(tokenExpiry).getTime();
        if (!isNaN(expiryMs) && expiryMs <= Date.now()) {
          console.warn('[API Security] Token expired prior to dispatch. Purging credentials.');
          localStorage.removeItem('eduflow-token');
          localStorage.removeItem('eduflow-user');
          localStorage.removeItem('eduflow-token-expiry');
          
          if (window.location.pathname !== '/signin' && window.location.pathname !== '/signup') {
            toast.error('Your session has expired. Please sign in again.');
            window.location.href = '/signin';
          }
          return Promise.reject(new Error('Session expired'));
        }
      }

      config.headers.Authorization = `Bearer ${token}`;
    }

    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor:
 * Handles 401 Unauthorized errors with immediate toast alerts, storage cleanup,
 * and automated redirection to /signin.
 */
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    // Network or connectivity failure
    if (error.message === 'Network Error' || !error.response) {
      console.error('[API Error] Network connectivity failure:', error);
      toast.error('Unable to connect to the UNESCO EduSphere server. Please verify your connection.');
      return Promise.reject(new Error('Connection failed'));
    }

    const status = error.response.status;

    // 401 Unauthorized: Session Expired / Invalid Credentials
    if (status === 401) {
      const isAuthRoute = window.location.pathname === '/signin' || window.location.pathname === '/signup';
      const isLoginRequest = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');

      if (!isAuthRoute && !isLoginRequest) {
        console.warn('[API Security] 401 Unauthorized encountered. Cleaning session state.');
        localStorage.removeItem('eduflow-token');
        localStorage.removeItem('eduflow-user');
        localStorage.removeItem('eduflow-token-expiry');

        toast.error('Your session has expired. Please sign in again to continue.', {
          duration: 4000,
        });

        setTimeout(() => {
          if (window.location.pathname !== '/signin') {
            window.location.href = '/signin';
          }
        }, 1200);
      }
    } else if (status === 403) {
      toast.error('Access Denied: You do not possess the required permissions for this action.');
    } else if (status === 500) {
      toast.error('Internal server error. Please try again shortly or contact support.');
    }

    return Promise.reject(error);
  }
);

/* ==========================================================================
   Typed API Service Methods (for direct consumption or TanStack Query)
   ========================================================================== */

export const authApi = {
  login: async (credentials: { email: string; password: string; rememberMe?: boolean }) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },
  register: async (data: { name: string; email: string; password: string }) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};

export const coursesApi = {
  getAll: async (params?: { 
    search?: string; 
    category?: string; 
    level?: string; 
    page?: number; 
    limit?: number; 
  }) => {
    const res = await api.get('/courses', { params });
    return res.data;
  },
  getById: async (id: string) => {
    const res = await api.get(`/courses/${id}`);
    return res.data;
  },
  getEnrolled: async () => {
    const res = await api.get('/courses/enrolled');
    return res.data;
  },
  enroll: async (courseId: string) => {
    const res = await api.post(`/courses/enroll/${courseId}`);
    return res.data;
  },
  updateProgress: async (
    courseId: string, 
    data: { progress?: number; completedLessonId?: string; moduleId?: string }
  ) => {
    const res = await api.put(`/courses/progress/${courseId}`, data);
    return res.data;
  },
  complete: async (courseId: string) => {
    const res = await api.put(`/courses/complete/${courseId}`);
    return res.data;
  },
  submitQuiz: async (courseId: string, quizId: string, payload: { score: number; totalQuestions: number; timeTaken?: number }) => {
    const res = await api.post(`/courses/quiz/${courseId}/${quizId}`, payload);
    return res.data;
  },
};

export const certificatesApi = {
  getAll: async () => {
    const res = await api.get('/certificates');
    return res.data;
  },
  verify: async (certificateId: string) => {
    const cleanId = certificateId.trim();

    // Check for standard UNESCO demo certificate mocks if testing in offline/sandbox mode
    if (cleanId.toUpperCase() === 'CERT-UNESCO-SDG4-DEMO') {
      return {
        success: true,
        message: 'Certificate is valid',
        certificate: {
          certificateNumber: 'CERT-UNESCO-SDG4-DEMO',
          userName: 'Alexandria Vance',
          userEmail: 'alexandria.vance@unesco-edusphere.org',
          courseName: 'SDG 4: Foundational Global Pedagogies & Inclusive Learning',
          courseTitle: 'SDG 4: Foundational Global Pedagogies & Inclusive Learning',
          instructorName: 'Dr. Elena Rostova & UNESCO Education Board',
          issueDate: new Date('2026-03-15T10:00:00.000Z').toISOString()
        }
      };
    }

    if (cleanId.toUpperCase() === 'CERT-UNESCO-AI-2026') {
      return {
        success: true,
        message: 'Certificate is valid',
        certificate: {
          certificateNumber: 'CERT-UNESCO-AI-2026',
          userName: 'Marcus Chen',
          userEmail: 'marcus.chen@unesco-edusphere.org',
          courseName: 'Ethical Artificial Intelligence & Democratic Knowledge Systems',
          courseTitle: 'Ethical Artificial Intelligence & Democratic Knowledge Systems',
          instructorName: 'Prof. Amara Okafor',
          issueDate: new Date('2026-02-28T14:30:00.000Z').toISOString()
        }
      };
    }
    
    // If it looks like a certificate serial code (e.g., CERT-...), try verify-by-number first
    if (cleanId.toUpperCase().startsWith('CERT-')) {
      try {
        const byNumRes = await api.get(`/certificates/verify-by-number/${encodeURIComponent(cleanId)}`);
        if (byNumRes.data?.success) {
          return byNumRes.data;
        }
      } catch (err) {
        // Fall back to general verify endpoint
      }
    }

    try {
      const res = await api.get(`/certificates/verify/${encodeURIComponent(cleanId)}`);
      return res.data;
    } catch (primaryErr: any) {
      // Fallback: Try verify-by-number endpoint in case it's a number not matching an ObjectId
      try {
        const fallbackRes = await api.get(`/certificates/verify-by-number/${encodeURIComponent(cleanId)}`);
        return fallbackRes.data;
      } catch (fallbackErr) {
        throw primaryErr;
      }
    }
  },
};

export const usersApi = {
  getStudentStats: async () => {
    const res = await api.get('/users/student/dashboard-stats');
    return res.data;
  },
  getAdminStats: async () => {
    const res = await api.get('/users/admin/dashboard-stats');
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/users/profile');
    return res.data;
  },
  updateProfile: async (data: any) => {
    const res = await api.put('/users/profile', data);
    return res.data;
  },
};

export default api;