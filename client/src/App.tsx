import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/context/ThemeProvider";
import { AuthProvider, useAuth } from "@/context/AuthProvider";
import { AIAssistant } from "@/components/AIAssistant";
import { Footer } from "@/components/Footer";
import { useEffect } from "react";
import { toast } from "sonner";

// Pages
import Index from "./pages/Index";
import CoursesPage from "./pages/CoursesPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCertificatesPage from "./pages/AdminCertificatesPage";
import AdminStudentProfilePage from "./pages/AdminStudentProfilePage";
import CertificateVerifierPage from "./pages/CertificateVerifierPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";
import StudentCertificatesPage from "./pages/StudentCertificatesPage";

// Layout components
import { MainNav } from "./components/MainNav";

const queryClient = new QueryClient();

// Futuristic Security Loading Screen
const SecurityLoadingScreen = () => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
    <div className="relative">
      <div className="w-14 h-14 rounded-full border-2 border-unesco-blue/20 border-t-unesco-blue animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full bg-unesco-blue/10 animate-ping" />
      </div>
    </div>
    <div className="text-center">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
        Verifying Security Credentials
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
        UNESCO EduSphere Cryptographic Session Guard
      </p>
    </div>
  </div>
);

/**
 * AuthRoute: Prevents authenticated users from seeing Login/Signup.
 * Directs them straight to their authorized portal.
 */
const AuthRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <SecurityLoadingScreen />;
  }

  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to="/dashboard/admin" replace />;
    }
    return <Navigate to="/dashboard/student" replace />;
  }

  return <>{children}</>;
};

/**
 * StudentProtectedRoute: Guards student portals (/dashboard/student, /profile/student, /certificates).
 * Redirects unauthenticated users to /signin.
 */
const StudentProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <SecurityLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

/**
 * AdminProtectedRoute: Strictly enforces admin role for administrative portals.
 * Rejects unauthorized non-admin scholars with security notice and redirection.
 */
const AdminProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <SecurityLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  if (user?.role !== 'admin') {
    toast.error('Administrative Privilege Required', {
      description: 'Your account lacks security permissions to access the UNESCO Admin Portal.',
    });
    return <Navigate to="/dashboard/student" replace />;
  }

  return <>{children}</>;
};

// Conditional AI Assistant that hides on administrative routes
const ConditionalAIAssistant = () => {
  const location = useLocation();
  const isAdminPage =
    location.pathname.includes('/dashboard/admin') ||
    location.pathname.includes('/admin/');

  if (isAdminPage) return null;

  return <AIAssistant />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

const AppContent = () => {
  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <div className="relative min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-1">
          <Routes>
            {/* Public Global Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/course-detail/:id" element={<CourseDetailPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/verify-certificate" element={<CertificateVerifierPage />} />

            {/* Auth Routes (Guarded: logged-in redirected to dashboard) */}
            <Route
              path="/signin"
              element={
                <AuthRoute>
                  <SignInPage />
                </AuthRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <AuthRoute>
                  <SignUpPage />
                </AuthRoute>
              }
            />

            {/* Student Protected Routes */}
            <Route
              path="/dashboard/student"
              element={
                <StudentProtectedRoute>
                  <StudentDashboard />
                </StudentProtectedRoute>
              }
            />
            <Route
              path="/profile/student"
              element={
                <StudentProtectedRoute>
                  <ProfilePage />
                </StudentProtectedRoute>
              }
            />
            <Route
              path="/certificates"
              element={
                <StudentProtectedRoute>
                  <StudentCertificatesPage />
                </StudentProtectedRoute>
              }
            />
            <Route
              path="/profile/:role"
              element={
                <StudentProtectedRoute>
                  <ProfilePage />
                </StudentProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <StudentProtectedRoute>
                  <SettingsPage />
                </StudentProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/dashboard/admin"
              element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              }
            />
            <Route
              path="/admin/certificates"
              element={
                <AdminProtectedRoute>
                  <AdminCertificatesPage />
                </AdminProtectedRoute>
              }
            />
            <Route
              path="/admin/students/:id"
              element={
                <AdminProtectedRoute>
                  <AdminStudentProfilePage />
                </AdminProtectedRoute>
              }
            />

            {/* Navigation Safety Redirect Aliases */}
            <Route path="/admin/dashboard" element={<Navigate to="/dashboard/admin" replace />} />
            <Route path="/student/dashboard" element={<Navigate to="/dashboard/student" replace />} />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <ConditionalAIAssistant />
      </div>
    </TooltipProvider>
  );
};

export default App;
