import React, { useMemo } from 'react';
import { HeroSection } from '@/components/HeroSection';
import { CourseCard } from '@/components/CourseCard';
import { Button } from '@/components/ui/button';
import { 
  ArrowRight, 
  BookOpen, 
  Award, 
  Globe2, 
  Sparkles, 
  ShieldCheck, 
  Users2, 
  GraduationCap, 
  CheckCircle2, 
  TrendingUp, 
  FileCheck 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getFeaturedCourses } from '@/lib/data/mockCourses';
import { useCoursesQuery } from '@/hooks/useEduFlowQueries';

const Index = () => {
  const { data: coursesData, isLoading: loading } = useCoursesQuery({ limit: 3 });

  const featuredCourses = useMemo(() => {
    if (coursesData?.courses && coursesData.courses.length > 0) {
      return coursesData.courses.slice(0, 3).map((c: any) => ({
        id: c._id,
        title: c.title,
        description: c.description || '',
        instructor: c.instructorName || 'UNESCO Faculty',
        thumbnailUrl: c.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60',
        category: c.level || 'Foundational',
        duration: c.duration || '6 Weeks',
        lessonsCount: c.lessons?.length || 0,
        isPopular: true
      }));
    }
    return getFeaturedCourses().slice(0, 3);
  }, [coursesData]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* UNESCO Certified Curricula Showcase */}
      <section className="py-24 container relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 border border-unesco-blue/20 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Accredited Global Curriculum</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white">
              Featured UNESCO Curricula
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 max-w-xl text-base">
              Explore foundational and advanced technical pathways curated by international educators to empower tomorrow's leaders.
            </p>
          </div>
          <Button asChild variant="outline" className="mt-6 md:mt-0 glass-panel hover:bg-unesco-blue/10 border-unesco-blue/30 text-unesco-blue dark:text-cyan-300 font-medium">
            <Link to="/courses" className="gap-2">
              Explore Full Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-200/50 dark:bg-slate-800/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* SDG 4 Strategic Pillars */}
      <section className="py-24 bg-gradient-to-b from-slate-50 via-sky-50/30 to-slate-50 dark:from-slate-900/60 dark:via-unesco-navy dark:to-slate-900/60 border-y border-slate-200/60 dark:border-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-unesco-blue/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-unesco-blue dark:text-cyan-400 border border-unesco-blue/20 mb-4">
              <Globe2 className="w-3.5 h-3.5 text-unesco-blue dark:text-cyan-400" />
              <span>United Nations SDG 4 Mission Alignment</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white mb-4">
              Pillars of Equitable Digital Education
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-lg">
              Designed as an open public utility, UNESCO EduSphere provides unconstrained access to high-impact science, technology, and humanities education worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 hover:border-unesco-blue/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-unesco-blue to-cyan-500 text-white grid place-items-center mb-6 shadow-md shadow-unesco-blue/20 group-hover:scale-110 transition-transform">
                <Globe2 className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-3">
                Universal Open Access
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                100% barrier-free coursework structured without paywalls or geographic locks, bridging digital opportunity gaps across 195 nations.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 hover:border-unesco-blue/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-white grid place-items-center mb-6 shadow-md shadow-cyan-500/20 group-hover:scale-110 transition-transform">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-3">
                Verifiable Credentials
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Cryptographically verifiable certificates recorded with tamper-proof identifier codes, accepted by global academic institutions and employers.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 hover:border-unesco-blue/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white grid place-items-center mb-6 shadow-md shadow-blue-600/20 group-hover:scale-110 transition-transform">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-3">
                Multimodal AI Mentor
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Contextual AI tutor delivering on-demand step explanations, quiz preparation, and code debugging aligned with ethical pedagogical models.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 hover:border-unesco-blue/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white grid place-items-center mb-6 shadow-md shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                <TrendingUp className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-3">
                Competency Assessment
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Adaptive interactive quizzes, dynamic video checkpoint tracking, and immediate diagnostic feedback for verified mastery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Impact Numbers */}
      <section className="py-20 container">
        <div className="glass-panel rounded-3xl p-8 md:p-14 border border-unesco-blue/20 bg-gradient-to-br from-white/90 via-sky-50/50 to-white/90 dark:from-slate-900/90 dark:via-unesco-navy/80 dark:to-slate-900/90 shadow-xl shadow-unesco-blue/5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/10 text-center">
            <div className="pt-4 md:pt-0">
              <div className="text-4xl md:text-5xl font-extrabold font-display unesco-gradient-text">195</div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-2">Member States Reached</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Cross-continental reach</p>
            </div>
            <div className="pt-4 md:pt-0 md:pl-8">
              <div className="text-4xl md:text-5xl font-extrabold font-display text-cyan-600 dark:text-cyan-400">100%</div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-2">Free & Open-Source</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Zero commercial barriers</p>
            </div>
            <div className="pt-4 md:pt-0 md:pl-8">
              <div className="text-4xl md:text-5xl font-extrabold font-display unesco-gradient-text">50,000+</div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-2">Scholars Certified</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Active international learners</p>
            </div>
            <div className="pt-4 md:pt-0 md:pl-8">
              <div className="text-4xl md:text-5xl font-extrabold font-display text-emerald-600 dark:text-emerald-400">99.4%</div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-2">Verification Integrity</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tamper-proof credentials</p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Call to Action */}
      <section className="py-20 container mb-12">
        <div className="relative overflow-hidden rounded-3xl border border-unesco-blue/30 bg-gradient-to-r from-unesco-navy via-slate-900 to-unesco-navy p-10 md:p-16 text-white shadow-2xl">
          {/* Ambient luminous glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-unesco-blue/30 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-cyan-300 border border-white/20 mb-4">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>UNESCO EduSphere Digital Registry</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-display mb-4 leading-tight">
                Empower Your Future with UNESCO Certification
              </h2>
              <p className="text-slate-300 text-base md:text-lg mb-8 leading-relaxed">
                Join a worldwide network of scholars and researchers advancing knowledge, digital literacy, and sustainable development. Free, verified, and borderless.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-lg shadow-unesco-blue/30 font-semibold px-8">
                  <Link to="/courses">Explore Curricula</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="glass-panel text-white hover:bg-white/10 border-white/30 font-semibold px-8">
                  <Link to="/verify-certificate">Verify Certificate</Link>
                </Button>
              </div>
            </div>

            <div className="w-full max-w-sm glass-card p-6 rounded-2xl border border-white/20 text-slate-100 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">SDG 4 Certificate Portal</span>
                <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Registry
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-cyan-400 shrink-0" />
                  <span className="text-sm">Cryptographic verification token</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-cyan-400 shrink-0" />
                  <span className="text-sm">Standardized syllabus milestones</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-cyan-400 shrink-0" />
                  <span className="text-sm">Multilingual global compatibility</span>
                </div>
              </div>
              <div className="mt-2 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>Issuing Authority</span>
                <span className="font-semibold text-white">UNESCO EduSphere</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
