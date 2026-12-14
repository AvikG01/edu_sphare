import React, { useEffect, useRef } from 'react';
import { SignInForm } from '@/components/SignInForm';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthProvider';
import { Globe2, ShieldCheck, Sparkles, GraduationCap, CheckCircle2 } from 'lucide-react';

const SignInPage = () => {
  const { isAuthenticated, user } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    console.log('SignInPage - Auth State:', { isAuthenticated, user });
  }, [isAuthenticated, user]);

  // Interactive UNESCO Azure & Luminous Cyan canvas effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let mouse = {
      x: canvas.width / 2,
      y: canvas.height / 2
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      const gradient = ctx.createRadialGradient(
        mouse.x, mouse.y, 0,
        mouse.x, mouse.y, canvas.width * 0.75
      );

      gradient.addColorStop(0, 'rgba(0, 119, 215, 0.22)');
      gradient.addColorStop(0.4, 'rgba(0, 229, 255, 0.08)');
      gradient.addColorStop(1, 'rgba(7, 16, 38, 0)');

      ctx.fillStyle = 'rgba(7, 16, 38, 1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Crystalline grid overlay
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.04)';
      ctx.lineWidth = 1;

      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }

      for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative text-slate-100">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full -z-10"
      />

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left column: Sign in form */}
        <div className="lg:w-1/2 flex flex-col justify-center p-8 sm:p-14 lg:p-20 z-10">
          <div className="mb-10">
            <Link to="/" className="inline-flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-unesco-blue to-cyan-400 text-white grid place-items-center shadow-lg shadow-unesco-blue/30 group-hover:scale-105 transition-transform">
                <Globe2 className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl leading-none font-display tracking-tight text-white">
                  UNESCO EduSphere
                </span>
                <span className="text-[10px] text-cyan-400 font-semibold tracking-wider uppercase mt-0.5">
                  Global Digital Learning Initiative
                </span>
              </div>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-white mb-2">
              Welcome back
            </h1>
            <p className="text-slate-400 text-sm">
              Sign in to continue your verifiable SDG 4 educational milestones.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-white/10 max-w-md w-full shadow-2xl">
            <SignInForm />
          </div>
        </div>

        {/* Right column: UNESCO Mission banner */}
        <div className="lg:w-1/2 p-8 sm:p-14 lg:p-20 flex items-center justify-center z-10">
          <div className="max-w-md w-full space-y-6">
            <div className="glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-unesco-blue/20 text-cyan-300 border border-unesco-blue/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>UN SDG 4 Certified Platform</span>
              </div>

              <div>
                <h2 className="text-2xl font-bold font-display text-white mb-2">
                  Universal Education Without Borders
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Join a global network of over 50,000 scholars enrolled in open curricula backed by international education standards.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                  <span>Tuition-free foundational & advanced curricula</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                  <span>Cryptographically verified academic certificates</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                  <span>Interactive lesson quizzes & 24/7 AI mentoring</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>Accreditation Coalition</span>
                <span className="font-semibold text-white">195 Member States</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
