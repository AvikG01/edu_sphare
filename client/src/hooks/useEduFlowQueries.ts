import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { coursesApi, authApi, certificatesApi, usersApi } from '@/lib/api';
import { useAuth, STORAGE_KEYS, decodeJwtPayload } from '@/context/AuthProvider';
import { useNavigate } from 'react-router-dom';

/* ==========================================================================
   Query Key Factories
   ========================================================================== */

export const queryKeys = {
  courses: (params?: any) => ['courses', params] as const,
  course: (id: string) => ['course', id] as const,
  enrolledCourses: () => ['enrolledCourses'] as const,
  studentStats: () => ['studentStats'] as const,
  certificates: () => ['certificates'] as const,
  verifyCertificate: (id: string) => ['certificate-verify', id] as const,
};

/* ==========================================================================
   1. Authentication Queries & Mutations
   ========================================================================== */

/**
 * Mutation for /api/auth/login with JWT token extraction and session initialization
 */
export const useLoginMutation = () => {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string; rememberMe?: boolean }) => {
      return await authApi.login(credentials);
    },
    onSuccess: (data, variables) => {
      const { token, user: rawUser, expiresIn } = data;
      const formattedUser = {
        ...rawUser,
        id: rawUser.id || rawUser._id,
      };

      // Compute expiration
      let expiryIso: string;
      const payload = decodeJwtPayload(token);
      if (payload && typeof payload.exp === 'number') {
        expiryIso = new Date(payload.exp * 1000).toISOString();
      } else {
        const d = new Date();
        d.setDate(d.getDate() + (variables.rememberMe ? 30 : 1));
        expiryIso = d.toISOString();
      }

      // Persist credentials
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(formattedUser));
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, expiryIso);

      setUser(formattedUser);

      // Invalidate relevant user queries
      queryClient.invalidateQueries({ queryKey: queryKeys.enrolledCourses() });
      queryClient.invalidateQueries({ queryKey: queryKeys.studentStats() });

      toast.success(`Welcome back, ${formattedUser.name}!`);

      if (formattedUser.role === 'admin') {
        navigate('/dashboard/admin');
      } else {
        navigate('/dashboard/student');
      }
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || 'Authentication failed. Please check your credentials.';
      toast.error('Login Failed', { description: msg });
    },
  });
};

/* ==========================================================================
   2. Course Catalog & Detailed Syllabus Queries
   ========================================================================== */

/**
 * Query for fetching all courses (/api/courses) with filters, search, and pagination
 */
export const useCoursesQuery = (params?: {
  search?: string;
  category?: string;
  level?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: queryKeys.courses(params),
    queryFn: async () => {
      return await coursesApi.getAll(params);
    },
    staleTime: 1000 * 60 * 2, // 2 minutes cache
    refetchOnWindowFocus: false,
  });
};

/**
 * Query for single course details (/api/courses/:id)
 */
export const useCourseDetailQuery = (courseId: string) => {
  return useQuery({
    queryKey: queryKeys.course(courseId),
    queryFn: async () => {
      return await coursesApi.getById(courseId);
    },
    enabled: !!courseId,
    staleTime: 1000 * 60 * 3, // 3 minutes
  });
};

/**
 * Query for enrolled courses (/api/courses/enrolled)
 */
export const useEnrolledCoursesQuery = () => {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: queryKeys.enrolledCourses(),
    queryFn: async () => {
      return await coursesApi.getEnrolled();
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 1, // 1 minute
  });
};

/* ==========================================================================
   3. Course Enrollment Mutation (/api/courses/enroll/:id)
   ========================================================================== */

export const useEnrollCourseMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      return await coursesApi.enroll(courseId);
    },
    onSuccess: (data, courseId) => {
      // Invalidate relevant queries so UI reflects updated enrollment
      queryClient.invalidateQueries({ queryKey: queryKeys.course(courseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.enrolledCourses() });
      queryClient.invalidateQueries({ queryKey: queryKeys.studentStats() });

      toast.success('Successfully Enrolled!', {
        description: 'You now have full access to all lessons and quizzes in this track.',
      });
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || 'Could not complete enrollment.';
      toast.error('Enrollment Failed', { description: msg });
    },
  });
};

/* ==========================================================================
   4. Dynamic Progress Tracking Mutation (/api/courses/progress/:id)
   ========================================================================== */

export const useUpdateProgressMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      progress,
      completedLessonId,
      moduleId,
    }: {
      courseId: string;
      progress?: number;
      completedLessonId?: string;
      moduleId?: string;
    }) => {
      return await coursesApi.updateProgress(courseId, {
        progress,
        completedLessonId,
        moduleId,
      });
    },
    onSuccess: (data, variables) => {
      // Invalidate queries so progress meters and checkpoints update in real-time
      queryClient.invalidateQueries({ queryKey: queryKeys.course(variables.courseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.enrolledCourses() });
      queryClient.invalidateQueries({ queryKey: queryKeys.studentStats() });

      if (variables.progress === 100) {
        toast.success('Curriculum Completed! 100%', {
          description: 'Congratulations! You have completed all milestones for this track.',
        });
      }
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || 'Failed to sync progress with the server.';
      toast.error('Sync Error', { description: msg });
    },
  });
};

/**
 * Mutation for completing a course (/api/courses/complete/:id) and generating certificate
 */
export const useCompleteCourseMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      return await coursesApi.complete(courseId);
    },
    onSuccess: (data, courseId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.course(courseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.enrolledCourses() });
      queryClient.invalidateQueries({ queryKey: queryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: queryKeys.studentStats() });

      toast.success('Course Conferred!', {
        description: 'Your verified UNESCO certificate has been recorded in the public registry.',
      });
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || 'Failed to complete course.';
      toast.error('Error', { description: msg });
    },
  });
};

/* ==========================================================================
   5. Public Certificate Verification Query (/api/certificates/verify/:id)
   ========================================================================== */

export const useVerifyCertificateQuery = (
  certificateId: string,
  options?: { enabled?: boolean }
) => {
  const cleanId = certificateId.trim();

  return useQuery({
    queryKey: queryKeys.verifyCertificate(cleanId),
    queryFn: async () => {
      if (!cleanId) return null;
      return await certificatesApi.verify(cleanId);
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!cleanId,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    refetchOnWindowFocus: false,
  });
};

/* ==========================================================================
   6. Student Dashboard & Certificates Queries
   ========================================================================== */

export const useCertificatesQuery = () => {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: queryKeys.certificates(),
    queryFn: async () => {
      return await certificatesApi.getAll();
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useStudentDashboardStatsQuery = () => {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: queryKeys.studentStats(),
    queryFn: async () => {
      return await usersApi.getStudentStats();
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useAdminDashboardStatsQuery = () => {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminStats'] as const,
    queryFn: async () => {
      return await usersApi.getAdminStats();
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 2,
  });
};

