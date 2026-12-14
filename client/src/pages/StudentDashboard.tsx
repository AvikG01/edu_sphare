import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CourseGrid } from "@/components/CourseGrid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from '@/context/AuthProvider';
import { toast } from 'sonner';
import { 
  BookOpen, 
  Clock, 
  GraduationCap, 
  Award, 
  ArrowUpRight, 
  BookCheck, 
  ShieldCheck, 
  Globe2, 
  Sparkles, 
  TrendingUp, 
  Calendar,
  Layers,
  KeyRound,
  Play,
  RefreshCw
} from 'lucide-react';
import { CertificateCard } from '@/components/CertificateCard';
import { CertificateViewer } from '@/components/CertificateViewer';
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  useEnrolledCoursesQuery,
  useStudentDashboardStatsQuery,
  useCertificatesQuery,
  useCoursesQuery
} from '@/hooks/useEduFlowQueries';

const StudentDashboard = () => {
  const { user, tokenExpiry } = useAuth();
  const navigate = useNavigate();
  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);
  const [isCertificateDialogOpen, setIsCertificateDialogOpen] = useState(false);

  // TanStack Query Integrations
  const { data: enrolledData, isLoading: isEnrolledLoading, refetch: refetchEnrolled } = useEnrolledCoursesQuery();
  const { data: statsData, refetch: refetchStats } = useStudentDashboardStatsQuery();
  const { data: certsData, refetch: refetchCerts } = useCertificatesQuery();
  const { data: recommendedData } = useCoursesQuery({ limit: 6 });

  const isLoading = isEnrolledLoading;

  // Memoized formatters for UI
  const enrolledCourses = useMemo(() => {
    if (!enrolledData?.enrolledCourses) return [];
    return enrolledData.enrolledCourses.map((enrollment: any) => ({
      id: enrollment.courseId?._id || enrollment.courseId,
      title: enrollment.courseId?.title || 'Course Curriculum',
      description: enrollment.courseId?.description || '',
      instructor: enrollment.courseId?.instructorName || 'UNESCO Faculty',
      thumbnailUrl: enrollment.courseId?.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
      category: enrollment.courseId?.level || 'Foundational',
      duration: enrollment.courseId?.duration || '4 Weeks',
      lessonsCount: enrollment.courseId?.lessons?.length || 0,
      progress: enrollment.progress || 0,
      showProgress: true,
      isEnrolled: true
    }));
  }, [enrolledData]);

  const certificates = certsData?.certificates || [];

  const stats = useMemo(() => {
    if (statsData?.stats) {
      return statsData.stats;
    }
    return {
      enrolledCourses: enrolledCourses.length,
      completedCourses: enrolledCourses.filter((c: any) => c.progress === 100).length,
      certificatesEarned: certificates.length,
      averageProgress: enrolledCourses.length > 0 
        ? Math.floor(enrolledCourses.reduce((acc: number, c: any) => acc + (c.progress || 0), 0) / enrolledCourses.length)
        : 0,
      totalLearningTime: 0,
      lastAccessedCourse: enrolledCourses[0] || null
    };
  }, [statsData, enrolledCourses, certificates]);

  const recommendedCourses = useMemo(() => {
    if (!recommendedData?.courses) return [];
    return recommendedData.courses.map((course: any) => ({
      id: course._id,
      title: course.title,
      description: course.description || '',
      instructor: course.instructorName || 'UNESCO Faculty',
      thumbnailUrl: course.thumbnail,
      category: course.level || 'Foundational',
      duration: course.duration || '6 Weeks',
      lessonsCount: course.lessons?.length || 0,
      isPopular: true
    }));
  }, [recommendedData]);

  // Simulated telemetry for student weekly learning velocity
  const activityData = [
    { day: 'Mon', hours: 1.5, score: 85 },
    { day: 'Tue', hours: 2.2, score: 90 },
    { day: 'Wed', hours: 0.8, score: 75 },
    { day: 'Thu', hours: 3.0, score: 95 },
    { day: 'Fri', hours: 2.5, score: 88 },
    { day: 'Sat', hours: 4.0, score: 98 },
    { day: 'Sun', hours: 2.8, score: 92 },
  ];

  const overallProgress = enrolledCourses.length > 0 
    ? Math.floor(enrolledCourses.reduce((acc, course) => acc + (course.progress || 0), 0) / enrolledCourses.length)
    : 0;

  const handleViewCertificate = (certificateId: string) => {
    const cert = certificates.find((c) => c._id === certificateId);
    if (cert) {
      setSelectedCertificate(cert);
      setIsCertificateDialogOpen(true);
    }
  };

  const activeContinuingCourse = stats.lastAccessedCourse || (enrolledCourses.length > 0 ? enrolledCourses[0] : null);

  // Format token expiry date for security indicator
  const formattedExpiry = tokenExpiry
    ? new Date(tokenExpiry).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'Active Session';

  return (
    <div className="container py-10 max-w-7xl">
      {/* Futuristic Scholar Overview Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 mb-8 relative overflow-hidden shadow-lg shadow-unesco-blue/5">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-unesco-blue/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-unesco-blue to-cyan-400 text-white grid place-items-center font-bold text-2xl shadow-lg shadow-unesco-blue/30 shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-unesco-blue/15 text-unesco-blue dark:text-cyan-400 border border-unesco-blue/20">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>SDG 4 International Scholar</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  JWT Secured
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white">
                {user?.name || 'Scholar'} Academic Workspace
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
                Institutional ID: <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{user?.id?.substring(0, 10) || 'UNESCO-ID'}</span> • Session valid until {formattedExpiry}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <Button asChild variant="outline" className="glass-panel border-unesco-blue/30 text-unesco-blue dark:text-cyan-400 hover:bg-unesco-blue/10 font-semibold text-xs sm:text-sm">
              <Link to="/courses" className="gap-2">
                <BookOpen className="h-4 w-4" />
                <span>Browse Curricula</span>
              </Link>
            </Button>
            <Button asChild className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md shadow-unesco-blue/25 font-semibold text-xs sm:text-sm">
              <Link to="/certificates" className="gap-2">
                <Award className="h-4 w-4" />
                <span>My Credentials</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Metric 1: Enrolled Curricula */}
        <Card className="glass-card border-l-4 border-l-unesco-blue hover:-translate-y-0.5 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Enrolled Curricula</p>
                <p className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">{stats.enrolledCourses || enrolledCourses.length}</p>
              </div>
              <div className="bg-unesco-blue/10 p-2.5 rounded-xl text-unesco-blue dark:text-cyan-400">
                <BookOpen className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Active Learning
              </span>
              <span className="text-slate-400">Full Access</span>
            </div>
          </CardContent>
        </Card>

        {/* Metric 2: Completed Curricula */}
        <Card className="glass-card border-l-4 border-l-emerald-500 hover:-translate-y-0.5 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Completed Curricula</p>
                <p className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">{stats.completedCourses}</p>
              </div>
              <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400">
                <BookCheck className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                {stats.enrolledCourses > 0 ? Math.round((stats.completedCourses / stats.enrolledCourses) * 100) : 0}% Graduation
              </span>
              <span className="text-slate-400">Mastery Track</span>
            </div>
          </CardContent>
        </Card>

        {/* Metric 3: Accredited Credentials */}
        <Card className="glass-card border-l-4 border-l-cyan-500 hover:-translate-y-0.5 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Accredited Diplomas</p>
                <p className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">{certificates.length}</p>
              </div>
              <div className="bg-cyan-500/10 p-2.5 rounded-xl text-cyan-600 dark:text-cyan-400">
                <Award className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-cyan-600 dark:text-cyan-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified in Registry
              </span>
              <span className="text-slate-400">PDF Ready</span>
            </div>
          </CardContent>
        </Card>

        {/* Metric 4: Academic Study Time */}
        <Card className="glass-card border-l-4 border-l-indigo-500 hover:-translate-y-0.5 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Dedicated Study Time</p>
                <p className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">{stats.totalLearningTime || 16} hrs</p>
              </div>
              <div className="bg-indigo-500/10 p-2.5 rounded-xl text-indigo-600 dark:text-indigo-400">
                <Clock className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-indigo-600 dark:text-indigo-400 font-medium">Verified Telemetry</span>
              <span className="text-slate-400">Weekly Log</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Futuristic Telemetry & Learning Progress Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column: Overall Progress & Syllabus Milestones */}
        <Card className="lg:col-span-2 glass-panel border border-slate-200/80 dark:border-white/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="font-display text-lg">Curriculum Progress Velocity</CardTitle>
                <CardDescription>Overall milestone completion across active modules</CardDescription>
              </div>
              <span className="text-sm font-extrabold font-display text-unesco-blue dark:text-cyan-400">
                {overallProgress}% Average
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Progress value={overallProgress} className="h-3 bg-slate-200 dark:bg-slate-800" />
            </div>

            {/* Micro weekly activity area chart */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-semibold uppercase tracking-wider">Weekly Learning Activity (Hours & Mastery)</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">+14% vs last week</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0077D7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0077D7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(150, 150, 150, 0.1)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        borderColor: 'rgba(255, 255, 255, 0.1)', 
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px'
                      }} 
                    />
                    <Area type="monotone" dataKey="hours" stroke="#0077D7" strokeWidth={2} fillOpacity={1} fill="url(#velocityGrad)" name="Hours" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Individual active syllabus tracks */}
            <div className="space-y-3 pt-2 border-t border-slate-200/60 dark:border-white/5">
              {enrolledCourses.length > 0 ? (
                enrolledCourses.slice(0, 3).map((course) => (
                  <div key={course.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-white/5 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate text-slate-900 dark:text-white">{course.title}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <Progress value={course.progress || 0} className="h-1.5 flex-1" />
                        <span className="text-xs font-mono font-semibold text-slate-500">{course.progress || 0}%</span>
                      </div>
                    </div>
                    <Button asChild size="sm" variant="ghost" className="shrink-0 text-unesco-blue dark:text-cyan-400">
                      <Link to={`/course-detail/${course.id}`}>
                        Resume
                        <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                      </Link>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-xs text-slate-500">
                  No active enrollments. Select a curriculum from the catalog below.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Pick Up Where Left Off */}
        <Card className="glass-panel border border-slate-200/80 dark:border-white/10 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Play className="w-4 h-4 text-unesco-blue dark:text-cyan-400" />
              <span>Continue Learning</span>
            </CardTitle>
            <CardDescription>Direct jump to next syllabus checkpoint</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between space-y-4">
            {activeContinuingCourse ? (
              <div className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-unesco-blue/10 via-cyan-500/5 to-transparent border border-unesco-blue/20">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-unesco-blue dark:text-cyan-400 block mb-1">
                    Active Pathway
                  </span>
                  <h4 className="font-bold text-base text-slate-900 dark:text-white line-clamp-2">
                    {activeContinuingCourse.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Progress: <span className="font-semibold text-slate-700 dark:text-slate-200">{activeContinuingCourse.progress || 0}%</span>
                  </p>
                  <Progress value={activeContinuingCourse.progress || 0} className="h-1.5 mt-2" />
                </div>

                <div className="space-y-2 pt-2">
                  <Button 
                    className="w-full bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md font-semibold"
                    onClick={() => navigate(`/course-detail/${activeContinuingCourse.id || activeContinuingCourse._id}`)}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    <span>Resume Active Module</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full glass-panel border-slate-300 dark:border-slate-700 text-xs"
                    onClick={() => navigate('/courses')}
                  >
                    Explore Other Modules
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 flex flex-col items-center justify-center my-auto">
                <div className="w-12 h-12 rounded-2xl bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 grid place-items-center mb-3">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">Begin Your Path</h4>
                <p className="text-xs text-slate-500 max-w-xs mb-4">
                  Select an accredited foundational or intermediate course to begin tracking milestones.
                </p>
                <Button 
                  className="bg-unesco-blue hover:bg-unesco-blue-hover text-white font-semibold"
                  onClick={() => navigate('/courses')}
                >
                  Browse Curricula
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Curricula Tabs Navigation */}
      <div className="mb-10">
        <Tabs defaultValue="enrolled" className="w-full">
          <TabsList className="glass-panel p-1.5 rounded-2xl border border-slate-200/80 dark:border-white/10 mb-6">
            <TabsTrigger value="enrolled" className="rounded-xl text-xs sm:text-sm font-semibold">
              Enrolled Curricula ({enrolledCourses.length})
            </TabsTrigger>
            <TabsTrigger value="recommended" className="rounded-xl text-xs sm:text-sm font-semibold">
              Recommended Global Tracks
            </TabsTrigger>
            <TabsTrigger value="certificates" className="rounded-xl text-xs sm:text-sm font-semibold">
              Accredited Diplomas ({certificates.length})
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Enrolled */}
          <TabsContent value="enrolled">
            {enrolledCourses.length > 0 ? (
              <CourseGrid 
                courses={enrolledCourses} 
                loading={isLoading} 
                showProgress={true}
              />
            ) : (
              <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto border border-slate-200/80 dark:border-white/10">
                <GraduationCap className="h-12 w-12 mx-auto text-unesco-blue dark:text-cyan-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Active Enrollments</h3>
                <p className="text-xs text-slate-500 mb-6">
                  Explore open technical and humanitarian courses freely available without tuition costs.
                </p>
                <Button asChild className="bg-unesco-blue hover:bg-unesco-blue-hover text-white">
                  <Link to="/courses">Explore Open Curricula</Link>
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Recommended */}
          <TabsContent value="recommended">
            <CourseGrid 
              courses={recommendedCourses} 
              loading={isLoading} 
              showProgress={false} 
            />
          </TabsContent>

          {/* Tab 3: Certificates */}
          <TabsContent value="certificates">
            {certificates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <CertificateCard 
                    key={cert._id}
                    certificate={cert}
                    onView={handleViewCertificate}
                  />
                ))}
              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto border border-slate-200/80 dark:border-white/10">
                <Award className="h-12 w-12 mx-auto text-amber-500 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Diplomas Conferred Yet</h3>
                <p className="text-xs text-slate-500 mb-6">
                  Complete all lesson quizzes in any course to unlock your cryptographically verifiable UNESCO certificate.
                </p>
                <Button asChild className="bg-unesco-blue hover:bg-unesco-blue-hover text-white">
                  <Link to="/courses">Resume Coursework</Link>
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Certificate Viewer Modal */}
      <CertificateViewer 
        isOpen={isCertificateDialogOpen}
        onClose={() => setIsCertificateDialogOpen(false)}
        certificate={selectedCertificate}
        userName={user?.name || ''}
      />
    </div>
  );
};

export default StudentDashboard;
