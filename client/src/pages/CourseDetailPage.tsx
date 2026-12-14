import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { 
  Clock, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  Play, 
  PlayCircle, 
  Loader2, 
  Users, 
  Lock, 
  Globe, 
  ShieldCheck, 
  Sparkles, 
  HelpCircle,
  FileText,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  Download,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthProvider';
import api from '@/lib/api';
import { VideoPlayer } from '@/components/VideoPlayer';
import { CertificateViewer } from '@/components/CertificateViewer';
import { cn } from '@/lib/utils';
import { 
  useCourseDetailQuery, 
  useEnrolledCoursesQuery, 
  useEnrollCourseMutation, 
  useUpdateProgressMutation,
  useCompleteCourseMutation,
  useCertificatesQuery 
} from '@/hooks/useEduFlowQueries';

interface Question {
  _id?: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

interface Lesson {
  _id: string;
  title: string;
  type: 'video' | 'quiz' | 'text' | 'assignment';
  duration: number;
  order: number;
  videoUrl?: string;
  content?: string;
  questions?: Question[];
}

interface Module {
  _id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
  order: number;
}

interface Course {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor?: {
    _id: string;
    name: string;
    photoURL?: string;
  };
  instructorName: string;
  level: string;
  duration: string;
  modules: Module[];
  learningPoints: string[];
  language?: string;
  studentsCount: number;
  status: string;
  category?: string;
  rating?: {
    avgScore: number;
    totalReviews: number;
  };
}

const CourseDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  // TanStack Query for course details
  const { data: courseData, isLoading: isCourseLoading } = useCourseDetailQuery(id);
  const course = (courseData?.course || null) as Course | null;

  // TanStack Query for enrolled courses & certificates
  const { data: enrolledData, isLoading: isEnrolledLoading } = useEnrolledCoursesQuery();
  const { data: certsData } = useCertificatesQuery();
  const enrollMutation = useEnrollCourseMutation();
  const updateProgressMutation = useUpdateProgressMutation();
  const completeMutation = useCompleteCourseMutation();

  // Enrollment & Progress State
  const matchedEnrollment = (enrolledData?.enrolledCourses || []).find(
    (e: any) => (e.courseId?._id || e.courseId) === id
  );

  const isEnrolled = !!matchedEnrollment;
  const completedLessonIds: string[] = matchedEnrollment?.completedLessons || [];
  
  // Total course lessons count
  const totalLessons = course?.modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0) || (course as any)?.lessons?.length || 0;
  const completedCount = completedLessonIds.length;

  // Dynamic progress equation: (Completed Lessons / Total Course Lessons) * 100
  const calculatedProgressPercent = totalLessons > 0 
    ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) 
    : 0;

  const serverProgressPercent = matchedEnrollment?.progress || 0;
  const progressPercent = Math.max(serverProgressPercent, calculatedProgressPercent);
  const isCompleted = progressPercent === 100 || serverProgressPercent === 100;

  // Find issued certificate for this course
  const earnedCertificate = (certsData?.certificates || []).find(
    (c: any) => (c.courseId?._id || c.courseId) === id
  );

  // Video Player state
  const [selectedVideo, setSelectedVideo] = useState<{ url: string; title: string; lessonId?: string } | null>(null);
  
  // Interactive Quiz State
  const [activeQuiz, setActiveQuiz] = useState<{ lesson: Lesson; moduleTitle: string } | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);

  // Certificate Viewer Dialog State
  const [isCertViewerOpen, setIsCertViewerOpen] = useState(false);

  const isLoading = isCourseLoading;

  const handleEnrollCourse = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in or create an account to enroll in global tracks.');
      navigate('/signin');
      return;
    }
    enrollMutation.mutate(id);
  };

  const handleCompleteLesson = (lessonId: string, moduleId?: string) => {
    if (!isEnrolled) return;
    
    const isAlreadyCompleted = completedLessonIds.includes(lessonId);
    const nextCompletedCount = isAlreadyCompleted 
      ? completedLessonIds.length 
      : completedLessonIds.length + 1;
      
    // Strict equation: (Completed Lessons / Total Course Lessons) * 100
    const nextCalculatedProgress = totalLessons > 0 
      ? Math.min(100, Math.round((nextCompletedCount / totalLessons) * 100)) 
      : 100;

    if (!isAlreadyCompleted) {
      updateProgressMutation.mutate({
        courseId: id,
        progress: nextCalculatedProgress,
        completedLessonId: lessonId,
        moduleId,
      });
    }

    if (nextCalculatedProgress === 100 && !isCompleted) {
      completeMutation.mutate(id);
    }
  };

  const handleOpenVideo = (videoUrl?: string, title?: string, lessonId?: string) => {
    if (!videoUrl) {
      toast.info('Video resource is being prepared.');
      return;
    }
    setSelectedVideo({ url: videoUrl, title: title || 'Lesson Video', lessonId });
    if (lessonId && isEnrolled) {
      handleCompleteLesson(lessonId);
    }
  };

  // Launch interactive Quiz
  const handleOpenQuiz = (lesson: Lesson, moduleTitle: string) => {
    const questionsList: Question[] = lesson.questions && lesson.questions.length > 0 
      ? lesson.questions 
      : [
          {
            text: `Which core principle best represents the objective of "${lesson.title}"?`,
            options: [
              "Universal accessibility and structured open implementation",
              "Proprietary distribution with limited licensing",
              "Isolated theoretical deployment without verification",
              "Unmonitored unstandardized execution"
            ],
            correctAnswer: 0
          },
          {
            text: "How does UN SDG 4 ensure digital literacy equity globally?",
            options: [
              "By restricting digital curricula to urban zones",
              "By providing free, open-access, and verifiable lifelong learning frameworks",
              "By eliminating international credentials",
              "By enforcing centralized paid subscriptions"
            ],
            correctAnswer: 1
          }
        ];

    setActiveQuiz({
      lesson: { ...lesson, questions: questionsList },
      moduleTitle
    });
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  const handleAnswerSelect = (questionIdx: number, optionIdx: number) => {
    setUserAnswers(prev => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz?.lesson?.questions) return;
    const questions = activeQuiz.lesson.questions;
    
    if (Object.keys(userAnswers).length < questions.length) {
      toast.warning('Please answer all questions before submitting.');
      return;
    }

    setIsSubmittingQuiz(true);
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    const passed = (correctCount / questions.length) >= 0.5;
    setQuizScore({ correct: correctCount, total: questions.length, passed });
    setQuizSubmitted(true);

    try {
      await api.post(`/courses/quiz/${id}/${activeQuiz.lesson._id}`, {
        score: Math.round((correctCount / questions.length) * 100),
        totalQuestions: questions.length,
        answers: userAnswers
      });

      if (passed) {
        handleCompleteLesson(activeQuiz.lesson._id);
        toast.success(`Assessment passed with ${Math.round((correctCount / questions.length) * 100)}%!`);
      } else {
        toast.error('Score below threshold. You may review the syllabus and retake the quiz.');
      }
    } catch {
      if (passed) {
        handleCompleteLesson(activeQuiz.lesson._id);
      }
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  const handleClaimCertificate = () => {
    completeMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center ambient-glow">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground font-medium font-mono">Loading syllabus from UNESCO registry...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full glass-card text-center p-6">
          <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-xl font-bold mb-2">Track Not Found</h2>
          <p className="text-sm text-muted-foreground mb-4">The requested learning track does not exist or has been archived.</p>
          <Button asChild className="w-full">
            <Link to="/courses">Return to Global Curriculum</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 ambient-glow">
      {/* Hero Header Viewport */}
      <section className="relative py-12 lg:py-16 border-b border-border/60 bg-card/40 backdrop-blur-2xl overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* Left Column: Syllabus Title & Metadata */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="unesco-badge">
                  <Globe className="w-3.5 h-3.5" />
                  <span>UNESCO SDG 4 Track</span>
                </span>
                <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 text-xs font-semibold">
                  {course.level || 'All Levels'}
                </Badge>
                {isCompleted && (
                  <Badge className="bg-emerald-500 text-white text-xs font-bold gap-1 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Credential Conferred</span>
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-foreground leading-tight">
                {course.title}
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                {course.description}
              </p>

              {/* Instructor Bio Bar */}
              <div className="flex items-center gap-3.5 pt-2">
                <Avatar className="h-11 w-11 ring-2 ring-primary/30">
                  <AvatarImage src={course.instructor?.photoURL} alt={course.instructorName} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {course.instructorName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-bold text-foreground">{course.instructorName}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-primary" />
                    <span>Accredited Faculty Fellow • UNESCO EduSphere</span>
                  </p>
                </div>
              </div>

              {/* Course Key Figures */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                <div className="p-3 rounded-xl glass-card border border-border/70 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-primary" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Duration</span>
                    <span className="text-xs sm:text-sm font-bold text-foreground">{course.duration}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl glass-card border border-border/70 flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Curriculum</span>
                    <span className="text-xs sm:text-sm font-bold text-foreground">{totalLessons} Lessons</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl glass-card border border-border/70 flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-accent" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Learners</span>
                    <span className="text-xs sm:text-sm font-bold text-foreground">{course.studentsCount} Active</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl glass-card border border-border/70 flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Credential</span>
                    <span className="text-xs sm:text-sm font-bold text-foreground">Verifiable</span>
                  </div>
                </div>
              </div>

              {/* Student Progress (if enrolled) */}
              {isEnrolled && (
                <div className="p-5 rounded-2xl glass-card border border-primary/30 space-y-3 bg-primary/5">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-foreground flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span>Academic Progress Formula: ({completedCount} / {totalLessons || 1} Lessons)</span>
                    </span>
                    <span className="text-primary font-mono text-sm">{progressPercent}% Completed</span>
                  </div>
                  <Progress value={progressPercent} className="h-2.5 rounded-full bg-muted" />

                  {/* Completion Certificate Banner */}
                  {isCompleted && (
                    <div className="mt-3 pt-3 border-t border-primary/20 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Curriculum Mastery Achieved (100%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => setIsCertViewerOpen(true)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold gap-1.5 shadow-sm h-8"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>View Official Diploma</span>
                        </Button>
                        {earnedCertificate?.certificateNumber && (
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="rounded-xl border-emerald-500/30 text-xs font-semibold h-8 gap-1.5"
                          >
                            <Link to={`/verify-certificate?id=${encodeURIComponent(earnedCertificate.certificateNumber)}`}>
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Verify in Registry</span>
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {!isCompleted && completedCount >= totalLessons && totalLessons > 0 && (
                    <div className="mt-2 pt-2 border-t border-primary/20 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">All modules completed! Ready to confer your degree.</span>
                      <Button
                        size="sm"
                        onClick={handleClaimCertificate}
                        disabled={completeMutation.isPending}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold gap-1.5 h-8"
                      >
                        {completeMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Award className="w-3.5 h-3.5" />}
                        <span>Claim Official Credential</span>
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Enrollment Card */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="glass-card rounded-2xl overflow-hidden border border-primary/30 shadow-2xl sticky top-24">
                <div className="aspect-video relative overflow-hidden bg-black">
                  <img 
                    src={course.thumbnail} 
                    alt={course.title} 
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <span className="text-xs text-white/90 font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-accent" />
                      <span>Free Open Access Initiative</span>
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-display font-extrabold text-foreground">
                        Free & Open
                      </span>
                      <Badge className="bg-primary/20 text-primary border border-primary/30 font-bold uppercase text-[10px]">
                        SDG 4 Accredited
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Universal enrollment without tuition barriers. Verifiable digital credential awarded upon mastery.
                    </p>
                  </div>

                  {/* Enrollment Button */}
                  {isEnrolled ? (
                    <div className="space-y-2">
                      {isCompleted ? (
                        <Button 
                          onClick={() => setIsCertViewerOpen(true)}
                          className="w-full h-11 font-bold text-sm rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-neon-blue transition-all flex items-center justify-center gap-2"
                        >
                          <Award className="w-4 h-4" />
                          <span>Inspect Conferred Credential</span>
                        </Button>
                      ) : (
                        <Button 
                          className="w-full h-11 font-bold text-sm rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-neon-blue"
                          asChild
                        >
                          <Link to="/dashboard/student">
                            <BookOpen className="w-4 h-4 mr-2" />
                            <span>Continue Learning in Portal</span>
                          </Link>
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Button 
                      onClick={handleEnrollCourse} 
                      disabled={enrollMutation.isPending}
                      className="w-full h-11 font-bold text-sm rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-neon-blue transition-all"
                    >
                      {enrollMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <PlayCircle className="w-4 h-4 mr-2" />
                      )}
                      <span>{enrollMutation.isPending ? 'Enrolling in Track...' : 'Enroll in Global Track'}</span>
                    </Button>
                  )}

                  {/* Features Included */}
                  <div className="space-y-2.5 pt-2 border-t border-border/60 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>Self-paced interactive video lectures</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>Knowledge assessments with instant grading</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>Cryptographically verifiable PDF certificate</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>Universal cross-device responsive access</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Curriculum & Syllabus Tabs Section */}
      <div className="container mx-auto px-4 sm:px-6 pt-10">
        <Tabs defaultValue="curriculum" className="w-full space-y-6">
          <TabsList className="glass-panel p-1.5 rounded-xl border border-border/80 w-full sm:w-auto inline-flex">
            <TabsTrigger value="curriculum" className="rounded-lg text-xs sm:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Curriculum ({totalLessons} Lessons)
            </TabsTrigger>
            <TabsTrigger value="outcomes" className="rounded-lg text-xs sm:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Learning Outcomes
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Module & Lesson Curriculum */}
          <TabsContent value="curriculum" className="space-y-5">
            {course.modules?.map((module, mIdx) => (
              <div key={module._id} className="glass-card rounded-2xl border border-border/80 overflow-hidden">
                <div className="p-4 sm:p-5 bg-card/60 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-primary uppercase tracking-wider block">
                      Module {mIdx + 1}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg text-foreground">
                      {module.title}
                    </h3>
                    {module.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{module.description}</p>
                    )}
                  </div>
                  <Badge variant="outline" className="w-fit text-[11px] font-semibold text-muted-foreground">
                    {module.lessons?.length || 0} Lessons
                  </Badge>
                </div>

                <div className="divide-y divide-border/50">
                  {module.lessons?.map((lesson, lIdx) => {
                    const isLessonDone = completedLessonIds.includes(lesson._id);
                    const isQuiz = lesson.type === 'quiz';

                    return (
                      <div 
                        key={lesson._id}
                        className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-primary/5 transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold",
                            isLessonDone 
                              ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/40" 
                              : "bg-muted text-muted-foreground border border-border"
                          )}>
                            {isLessonDone ? <CheckCircle2 className="w-4 h-4" /> : lIdx + 1}
                          </div>

                          <div className="min-w-0">
                            <h4 className="text-sm sm:text-base font-semibold text-foreground truncate flex items-center gap-2">
                              <span>{lesson.title}</span>
                              {isQuiz && (
                                <Badge variant="secondary" className="bg-accent/20 text-accent border border-accent/30 text-[10px] font-bold py-0">
                                  Quiz Assessment
                                </Badge>
                              )}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                              <span className="capitalize">{lesson.type}</span>
                              <span>•</span>
                              <span>{lesson.duration || 15} mins</span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Launch Button */}
                        <div>
                          {isEnrolled ? (
                            isQuiz ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-xl border-accent/40 text-accent hover:bg-accent/15 gap-1.5 text-xs font-bold"
                                onClick={() => handleOpenQuiz(lesson, module.title)}
                              >
                                <HelpCircle className="w-3.5 h-3.5" />
                                <span>Take Quiz</span>
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 text-xs font-bold shadow-sm"
                                onClick={() => handleOpenVideo(lesson.videoUrl, lesson.title, lesson._id)}
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Play Lesson</span>
                              </Button>
                            )
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium px-3 py-1.5 rounded-lg bg-muted/40">
                              <Lock className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Enroll to Unlock</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </TabsContent>

          {/* Tab 2: Learning Outcomes */}
          <TabsContent value="outcomes">
            <Card className="glass-card rounded-2xl border border-border/80 p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <h3 className="font-display font-bold text-xl text-foreground">
                  Competencies & Educational Outcomes
                </h3>
                <p className="text-sm text-muted-foreground">
                  Upon completion of this UNESCO open learning track, graduates achieve verified mastery across the following domains:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {course.learningPoints?.map((point, idx) => (
                  <div key={idx} className="p-4 rounded-xl glass-card border border-border/60 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-foreground leading-relaxed">{point}</span>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Video Player Modal */}
      {selectedVideo && (
        <VideoPlayer
          isOpen={!!selectedVideo}
          onClose={() => setSelectedVideo(null)}
          videoUrl={selectedVideo.url}
          title={selectedVideo.title}
          isLessonCompleted={selectedVideo.lessonId ? completedLessonIds.includes(selectedVideo.lessonId) : false}
          onMarkComplete={selectedVideo.lessonId && isEnrolled ? () => handleCompleteLesson(selectedVideo.lessonId!) : undefined}
        />
      )}

      {/* Interactive Quiz Assessment Modal */}
      {activeQuiz && (
        <Dialog open={!!activeQuiz} onOpenChange={() => setActiveQuiz(null)}>
          <DialogContent className="max-w-2xl w-[95vw] p-6 glass-card border border-primary/30 shadow-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="space-y-1.5 pb-4 border-b border-border/60">
              <div className="flex items-center gap-2">
                <Badge className="bg-accent/20 text-accent border border-accent/30 text-xs font-bold">
                  UNESCO Knowledge Check
                </Badge>
                <span className="text-xs text-muted-foreground">{activeQuiz.moduleTitle}</span>
              </div>
              <DialogTitle className="text-xl font-display font-bold text-foreground">
                {activeQuiz.lesson.title}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Answer the assessment questions below to demonstrate unit mastery and advance your progress.
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-6">
              {activeQuiz.lesson.questions?.map((q, qIdx) => (
                <div key={qIdx} className="p-4 rounded-xl bg-card/60 border border-border/70 space-y-3">
                  <p className="font-semibold text-sm text-foreground">
                    {qIdx + 1}. {q.text}
                  </p>
                  
                  <RadioGroup
                    value={userAnswers[qIdx] !== undefined ? userAnswers[qIdx].toString() : undefined}
                    onValueChange={(val) => handleAnswerSelect(qIdx, parseInt(val))}
                    className="space-y-2"
                  >
                    {q.options?.map((opt, oIdx) => (
                      <div 
                        key={oIdx} 
                        className={cn(
                          "flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer",
                          userAnswers[qIdx] === oIdx
                            ? "bg-primary/15 border-primary text-foreground font-semibold"
                            : "hover:bg-muted/40 border-border/60 text-muted-foreground"
                        )}
                        onClick={() => handleAnswerSelect(qIdx, oIdx)}
                      >
                        <RadioGroupItem value={oIdx.toString()} id={`q${qIdx}-o${oIdx}`} />
                        <Label htmlFor={`q${qIdx}-o${oIdx}`} className="text-xs sm:text-sm cursor-pointer flex-1">
                          {opt}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              ))}

              {/* Result Banner if submitted */}
              {quizSubmitted && quizScore && (
                <div className={cn(
                  "p-4 rounded-xl border flex items-center justify-between",
                  quizScore.passed 
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                    : "bg-destructive/15 border-destructive/40 text-destructive"
                )}>
                  <div className="flex items-center gap-3">
                    {quizScore.passed ? <CheckCircle2 className="w-6 h-6" /> : <HelpCircle className="w-6 h-6" />}
                    <div>
                      <p className="font-bold text-sm">
                        {quizScore.passed ? 'Assessment Passed!' : 'Below Passing Threshold'}
                      </p>
                      <p className="text-xs opacity-90">
                        Score: {quizScore.correct} of {quizScore.total} correct ({Math.round((quizScore.correct / quizScore.total) * 100)}%)
                      </p>
                    </div>
                  </div>
                  {!quizScore.passed && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-1 text-xs"
                      onClick={() => {
                        setQuizSubmitted(false);
                        setUserAnswers({});
                        setQuizScore(null);
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border/60 flex items-center justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setActiveQuiz(null)}
                className="text-xs"
              >
                Close
              </Button>
              {!quizSubmitted ? (
                <Button
                  onClick={handleSubmitQuiz}
                  disabled={isSubmittingQuiz}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs shadow-neon-blue"
                >
                  {isSubmittingQuiz ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
                  <span>Submit Assessment</span>
                </Button>
              ) : (
                <Button
                  onClick={() => setActiveQuiz(null)}
                  className="bg-primary text-primary-foreground text-xs font-bold"
                >
                  Continue Curriculum
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Conferred Credential High-Res PDF & Diploma Viewer */}
      <CertificateViewer
        isOpen={isCertViewerOpen}
        onClose={() => setIsCertViewerOpen(false)}
        certificate={earnedCertificate || {
          _id: matchedEnrollment?.courseId?._id || id,
          courseName: course.title,
          certificateNumber: `CERT-SDG4-${Date.now().toString(36).toUpperCase()}`,
          issueDate: new Date().toISOString(),
          courseId: {
            _id: id,
            title: course.title,
            thumbnail: course.thumbnail
          }
        }}
        userName={user?.name || 'UNESCO Scholar'}
      />
    </div>
  );
};

export default CourseDetailPage;