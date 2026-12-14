import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut 
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import api, { API_BASE_URL } from '@/lib/api';

// Supported system roles
export type UserRole = 'admin' | 'student';

// Extended User entity matching backend Mongoose schema
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  photoURL?: string;
  bio?: string;
  phone?: string;
  location?: string;
  enrolledCourses?: any[];
  certificates?: any[];
  preferences?: Record<string, any>;
  createdAt?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  tokenExpiry: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  loginWithGoogle: (rememberMe?: boolean) => Promise<void>;
  logout: (reason?: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  refreshSession: () => Promise<void>;
  updateUserContext: (updatedData: Partial<User>) => void;
  isAdmin: () => boolean;
  isStudent: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage keys expected by EduSphere architecture
export const STORAGE_KEYS = {
  TOKEN: 'eduflow-token',
  USER: 'eduflow-user',
  TOKEN_EXPIRY: 'eduflow-token-expiry',
} as const;

/**
 * Safely parse JWT payload without external libraries
 */
export const decodeJwtPayload = (token: string): any | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    // Replace URL-safe base64 characters
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.warn('[Security] Failed to decode JWT payload:', error);
    return null;
  }
};

/**
 * Validates if the token has expired either via JWT exp claim or localStorage expiry key
 */
export const isTokenExpired = (token: string | null, expiryDateStr: string | null): boolean => {
  if (!token) return true;

  const nowMs = Date.now();

  // 1. Check explicit localStorage expiry
  if (expiryDateStr) {
    const expiryTime = new Date(expiryDateStr).getTime();
    if (!isNaN(expiryTime) && expiryTime <= nowMs) {
      return true;
    }
  }

  // 2. Cross-verify with cryptographic exp claim inside the JWT
  const payload = decodeJwtPayload(token);
  if (payload && typeof payload.exp === 'number') {
    const jwtExpMs = payload.exp * 1000;
    if (jwtExpMs <= nowMs) {
      return true;
    }
  }

  return false;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [tokenExpiry, setTokenExpiry] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  const isCheckingRef = useRef(false);

  // Synchronize Axios default authorization header
  const setAuthHeader = useCallback((jwtToken: string | null) => {
    if (jwtToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
      api.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
      delete api.defaults.headers.common['Authorization'];
    }
  }, []);

  // Securely purge all session credentials from client storage
  const clearSessionStorage = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRY);
    setAuthHeader(null);
    setUser(null);
    setToken(null);
    setTokenExpiry(null);
  }, [setAuthHeader]);

  // Universal Logout handler
  const logout = useCallback(async (reason?: string) => {
    try {
      if (auth) {
        await firebaseSignOut(auth).catch(() => {});
      }
    } catch (err) {
      console.warn('[Security] Firebase signout notice:', err);
    } finally {
      clearSessionStorage();
      if (reason) {
        toast.info(reason);
      } else {
        toast.success('Signed out successfully');
      }
      // Redirect to signin
      if (window.location.pathname !== '/signin') {
        window.location.href = '/signin';
      }
    }
  }, [clearSessionStorage]);

  // Refresh user profile and verify active session against backend
  const refreshSession = useCallback(async () => {
    const activeToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (!activeToken) return;

    try {
      const response = await api.get('/auth/me');
      if (response.data?.success && response.data?.user) {
        const freshUser: User = {
          ...response.data.user,
          id: response.data.user.id || response.data.user._id,
        };
        setUser(freshUser);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(freshUser));
      }
    } catch (error: any) {
      console.warn('[Security] Session verification with /auth/me returned:', error?.response?.status);
      if (error?.response?.status === 401) {
        logout('Your security credentials have expired. Please sign in again.');
      }
    }
  }, [logout]);

  // Update in-memory and stored user without requiring re-authentication
  const updateUserContext = useCallback((updatedData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const merged = { ...prev, ...updatedData };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(merged));
      return merged;
    });
  }, []);

  // Initial authentication restoration & token expiration check
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const storedUserJson = localStorage.getItem(STORAGE_KEYS.USER);
        const storedExpiry = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);

        if (!storedToken || !storedUserJson) {
          clearSessionStorage();
          setIsLoading(false);
          return;
        }

        // Validate expiration timestamp
        if (isTokenExpired(storedToken, storedExpiry)) {
          console.warn('[Security] Stored JWT has expired. Purging session.');
          clearSessionStorage();
          toast.warning('Your session has expired. Please sign in again.');
          setIsLoading(false);
          return;
        }

        // Parse user data safely
        try {
          const parsedUser = JSON.parse(storedUserJson);
          setUser(parsedUser);
          setToken(storedToken);
          setTokenExpiry(storedExpiry);
          setAuthHeader(storedToken);
          
          // Verify against backend in background
          refreshSession().catch(() => {});
        } catch (e) {
          console.error('[Security] Corrupted user in localStorage:', e);
          clearSessionStorage();
        }
      } catch (err) {
        console.error('[Security] Error during auth initialization:', err);
        clearSessionStorage();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [clearSessionStorage, setAuthHeader, refreshSession]);

  // Periodic heartbeat / Watchdog: Inspect token expiry every 30 seconds
  useEffect(() => {
    const watchdog = setInterval(() => {
      if (isCheckingRef.current) return;
      isCheckingRef.current = true;

      const activeToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
      const activeExpiry = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);

      if (activeToken && isTokenExpired(activeToken, activeExpiry)) {
        console.warn('[Security] Periodic watchdog: Token expired.');
        logout('Session timed out for security. Please sign in again.');
      }
      isCheckingRef.current = false;
    }, 30000);

    return () => clearInterval(watchdog);
  }, [logout]);

  // Cross-tab synchronization via storage event
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.TOKEN) {
        if (!e.newValue) {
          // Token was cleared in another tab
          setUser(null);
          setToken(null);
          setTokenExpiry(null);
          setAuthHeader(null);
        } else {
          // Token was updated in another tab
          const newUserJson = localStorage.getItem(STORAGE_KEYS.USER);
          if (newUserJson) {
            try {
              setUser(JSON.parse(newUserJson));
              setToken(e.newValue);
              setTokenExpiry(localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY));
              setAuthHeader(e.newValue);
            } catch (err) {}
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [setAuthHeader]);

  // Calculate expiration date based on rememberMe or backend payload
  const calculateExpiryDate = (tokenString: string, rememberMe: boolean = false): string => {
    // Check if token payload has an exp claim
    const payload = decodeJwtPayload(tokenString);
    if (payload && typeof payload.exp === 'number') {
      return new Date(payload.exp * 1000).toISOString();
    }

    // Fallback: 30 days if rememberMe, otherwise 1 day
    const expiry = new Date();
    if (rememberMe) {
      expiry.setDate(expiry.getDate() + 30);
    } else {
      expiry.setDate(expiry.getDate() + 1);
    }
    return expiry.toISOString();
  };

  // Sign In implementation
  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: email.trim(),
        password,
        rememberMe,
      });

      if (!response.data?.success || !response.data?.token) {
        throw new Error(response.data?.message || 'Authentication failed');
      }

      const { token: jwtToken, user: rawUser } = response.data;
      const formattedUser: User = {
        ...rawUser,
        id: rawUser.id || rawUser._id,
      };

      const calculatedExpiry = calculateExpiryDate(jwtToken, rememberMe);

      // Persist to storage
      localStorage.setItem(STORAGE_KEYS.TOKEN, jwtToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(formattedUser));
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, calculatedExpiry);

      // Update state
      setToken(jwtToken);
      setUser(formattedUser);
      setTokenExpiry(calculatedExpiry);
      setAuthHeader(jwtToken);

      toast.success(`Welcome back, ${formattedUser.name}!`);
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Invalid email or password';
      toast.error('Authentication Failed', { description: errorMsg });
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Google OAuth sign-in implementation
  const loginWithGoogle = async (rememberMe: boolean = true) => {
    if (!auth || !googleProvider) {
      const msg = 'Google Federated Authentication is not configured in this environment.';
      toast.error('Provider Unavailable', { description: msg });
      throw new Error(msg);
    }

    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential) {
        throw new Error('Failed to obtain Google authentication credentials.');
      }

      const idToken = await result.user.getIdToken();
      const response = await api.post('/auth/google', {
        idToken,
        rememberMe,
      });

      if (!response.data?.success || !response.data?.token) {
        throw new Error(response.data?.message || 'Google sign-in failed on server');
      }

      const { token: jwtToken, user: rawUser } = response.data;
      const formattedUser: User = {
        ...rawUser,
        id: rawUser.id || rawUser._id,
      };

      const calculatedExpiry = calculateExpiryDate(jwtToken, rememberMe);

      localStorage.setItem(STORAGE_KEYS.TOKEN, jwtToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(formattedUser));
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, calculatedExpiry);

      setToken(jwtToken);
      setUser(formattedUser);
      setTokenExpiry(calculatedExpiry);
      setAuthHeader(jwtToken);

      toast.success(`Signed in as ${formattedUser.name}`);
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to authenticate with Google';
      toast.error('Google Sign-In Failed', { description: errorMsg });
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Up / Registration implementation
  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (!response.data?.success || !response.data?.token) {
        throw new Error(response.data?.message || 'Account registration failed');
      }

      const { token: jwtToken, user: rawUser } = response.data;
      const formattedUser: User = {
        ...rawUser,
        id: rawUser.id || rawUser._id,
      };

      // Register issued tokens are typically valid for 7 days
      const calculatedExpiry = calculateExpiryDate(jwtToken, false);

      localStorage.setItem(STORAGE_KEYS.TOKEN, jwtToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(formattedUser));
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, calculatedExpiry);

      setToken(jwtToken);
      setUser(formattedUser);
      setTokenExpiry(calculatedExpiry);
      setAuthHeader(jwtToken);

      toast.success('Scholar Account Created', {
        description: 'Welcome to the UNESCO EduSphere learning coalition!',
      });
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || 
        (error?.response?.data?.errors && error?.response?.data?.errors[0]?.msg) ||
        error?.message || 
        'Could not complete registration';
      toast.error('Registration Failed', { description: errorMsg });
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        tokenExpiry,
        isLoading,
        isAuthenticated: !!user && !!token,
        setUser,
        login,
        loginWithGoogle,
        logout,
        register,
        refreshSession,
        updateUserContext,
        isAdmin: () => user?.role === 'admin',
        isStudent: () => user?.role === 'student' || (!user?.role ? true : false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
