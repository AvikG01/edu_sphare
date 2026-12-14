import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SignUpForm({ className }: { className?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsLoading(true);
    
    try {
      await register(name, email, password);
      toast.success('Scholar account created successfully!');
      navigate('/dashboard/student');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMessage);
      toast.error('Registration failed', {
        description: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-200 text-sm font-medium">Full Name (Legal/Scholastic)</Label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            id="name"
            placeholder="Dr. Maya Lin"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="pl-10 h-11 bg-white/10 dark:bg-slate-900/60 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-unesco-blue"
            required
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-200 text-sm font-medium">Email Address</Label>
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
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password" className="text-slate-200 text-sm font-medium">Password</Label>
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
      
      <div className="space-y-2">
        <Label htmlFor="confirm-password" className="text-slate-200 text-sm font-medium">Confirm Password</Label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            id="confirm-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="pl-10 pr-10 h-11 bg-white/10 dark:bg-slate-900/60 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-unesco-blue"
            required
          />
        </div>
      </div>
      
      {error && (
        <div className="bg-destructive/15 border border-destructive/30 text-rose-300 text-sm rounded-lg p-3">
          {error}
        </div>
      )}
      
      <div className="pt-2">
        <Button 
          type="submit" 
          className="w-full h-11 bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-lg shadow-unesco-blue/25 font-semibold text-sm flex items-center justify-center gap-2" 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Registering Scholar...</span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              <span>Create Free Account</span>
            </>
          )}
        </Button>
      </div>
      
      <p className="text-center text-xs text-slate-400 pt-2">
        Already registered?{" "}
        <button 
          type="button" 
          className="text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-4" 
          onClick={() => navigate('/signin')}
        >
          Sign in
        </button>
      </p>
    </form>
  );
}
