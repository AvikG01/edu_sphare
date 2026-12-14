import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthProvider';
import { useLoginMutation } from '@/hooks/useEduFlowQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Lock, Mail, LogIn, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

export function SignInForm({ className }: { className?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({
      email: email.trim(),
      password,
      rememberMe,
    });
  };
  
  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle(rememberMe);
      const storedUser = localStorage.getItem('eduflow-user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        if (userData.role === 'admin') {
          navigate('/dashboard/admin');
        } else {
          navigate('/dashboard/student');
        }
      } else {
        navigate('/dashboard/student');
      }
    } catch (err) {
      // Handled in AuthProvider toast
    } finally {
      setIsGoogleLoading(false);
    }
  };
  
  const isSubmitting = loginMutation.isPending || isGoogleLoading;
  
  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-200 text-sm font-medium">Institutional Email</Label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            id="email"
            type="email"
            placeholder="scholar@unesco-edusphere.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="pl-10 h-11 bg-white/10 dark:bg-slate-900/60 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-unesco-blue"
            required
            disabled={isSubmitting}
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="password" className="text-slate-200 text-sm font-medium">Password</Label>
          <button type="button" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pl-10 pr-10 h-11 bg-white/10 dark:bg-slate-900/60 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-unesco-blue"
            required
            disabled={isSubmitting}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
            <span className="sr-only">Toggle password visibility</span>
          </button>
        </div>
      </div>
      
      <div className="flex items-center space-x-2 pt-1">
        <Checkbox 
          id="remember-me" 
          checked={rememberMe} 
          onCheckedChange={(checked) => {
            if (typeof checked === 'boolean') {
              setRememberMe(checked);
            }
          }}
          disabled={isSubmitting}
          className="border-white/30 data-[state=checked]:bg-unesco-blue data-[state=checked]:border-unesco-blue"
        />
        <Label htmlFor="remember-me" className="text-sm cursor-pointer text-slate-300">Remember credentials (30 days)</Label>
      </div>
      
      {loginMutation.error && (
        <div className="bg-destructive/15 border border-destructive/30 text-rose-300 text-sm rounded-lg p-3">
          {(loginMutation.error as any)?.response?.data?.message || 'Invalid credentials. Please verify your email and password.'}
        </div>
      )}
      
      <div className="pt-2">
        <Button 
          type="submit" 
          className="w-full h-11 bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-lg shadow-unesco-blue/25 font-semibold text-sm flex items-center justify-center gap-2" 
          disabled={isSubmitting}
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Authenticating Session...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              <span>Sign In with TanStack</span>
            </>
          )}
        </Button>
      </div>
      
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-slate-900/80 px-2 text-slate-400">
            Or federated access
          </span>
        </div>
      </div>
      
      <Button 
        type="button" 
        variant="outline" 
        className="w-full h-11 glass-panel text-white hover:bg-white/10 border-white/20 font-medium text-sm flex items-center justify-center" 
        disabled={isSubmitting}
        onClick={handleGoogleSignIn}
      >
        {isGoogleLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <svg className="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path
              d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z"
              fill="#EA4335"
            />
            <path
              d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z"
              fill="#4285F4"
            />
            <path
              d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z"
              fill="#FBBC05"
            />
            <path
              d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.2654 14.295L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z"
              fill="#34A853"
            />
          </svg>
        )}
        Sign in with Google
      </Button>
      
      <p className="text-center text-xs text-slate-400 pt-2">
        Don't have an academic account?{" "}
        <button 
          type="button" 
          className="text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-4" 
          onClick={() => navigate('/signup')}
        >
          Create one now
        </button>
      </p>
    </form>
  );
}
