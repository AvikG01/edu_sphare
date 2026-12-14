import React, { useState } from 'react';
import { CourseGrid } from '@/components/CourseGrid';
import { Input } from "@/components/ui/input";
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Globe, 
  Award, 
  GraduationCap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCoursesQuery, useEnrolledCoursesQuery } from '@/hooks/useEduFlowQueries';

const COURSES_PER_PAGE = 9;

interface CourseType {
  id: string;
  title: string;
  description: string;
  instructor: string;
  thumbnailUrl: string;
  category: string;
  duration: string;
  lessonsCount: number;
  studentsCount?: number;
  progress?: number;
  isPopular?: boolean;
  isNew?: boolean;
  isEnrolled?: boolean;
}

const levelTabs = [
  { id: 'all', label: 'All Global Tracks' },
  { id: 'Beginner', label: 'Foundational' },
  { id: 'Intermediate', label: 'Intermediate' },
  { id: 'Advanced', label: 'Advanced Research' },
];

const CoursesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // TanStack Query for enrolled courses
  const { data: enrolledData } = useEnrolledCoursesQuery();
  const enrolledCourseIds: string[] = (enrolledData?.enrolledCourses || []).map(
    (item: any) => item.courseId?._id || item.courseId
  );

  // TanStack Query for all courses with automatic cache & refetch
  const { 
    data: coursesData, 
    isLoading, 
    isFetching 
  } = useCoursesQuery({
    page: currentPage,
    limit: COURSES_PER_PAGE,
    search: searchQuery.trim() !== '' ? searchQuery : undefined,
    level: selectedLevel !== 'all' ? selectedLevel : undefined,
  });

  const rawCourses = coursesData?.courses || [];
  const totalPages = coursesData?.totalPages || 1;
  const totalCourses = coursesData?.totalCount || rawCourses.length;

  const formattedCourses: CourseType[] = rawCourses.map((course: any) => ({
    id: course._id,
    title: course.title,
    description: course.description,
    instructor: course.instructorName || 'UNESCO Academic Fellow',
    thumbnailUrl: course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
    category: course.level || 'Foundational',
    duration: course.duration || '6 weeks',
    lessonsCount: course.modules?.reduce((acc: number, module: any) => 
      acc + (module.lessons?.length || 0), 0) || 0,
    studentsCount: course.studentsCount || 0,
    isPopular: (course.studentsCount || 0) > 10,
    isNew: new Date(course.createdAt || Date.now()).getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000),
    isEnrolled: enrolledCourseIds.includes(course._id)
  }));

  // Client-side fallback filter if backend level parameter wasn't supplied
  const displayedCourses = selectedLevel === 'all' 
    ? formattedCourses 
    : formattedCourses.filter(c => c.category.toLowerCase() === selectedLevel.toLowerCase());

  return (
    <div className="min-h-screen pb-20 ambient-glow">
      {/* Header Banner */}
      <section className="py-12 sm:py-16 border-b border-border/50 bg-card/30 backdrop-blur-xl relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-primary/10 border border-primary/25 text-primary">
              <Globe className="w-3.5 h-3.5 text-primary" />
              <span>UNESCO Global Learning Portal</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold tracking-tight text-foreground">
              Universal Curriculum & <br />
              <span className="unesco-gradient-text">Open Learning Pathways</span>
            </h1>
            
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              Explore accredited, borderless educational tracks co-developed with leading global educators. Every completed course awards an internationally verifiable UN SDG 4 digital credential.
            </p>

            {/* Global Stats Strip */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 text-xs sm:text-sm font-semibold text-muted-foreground">
              <div className="flex items-center gap-1.5 text-foreground">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span>{totalCourses} Accredited Tracks</span>
              </div>
              <div className="flex items-center gap-1.5 text-foreground">
                <Award className="w-4 h-4 text-accent" />
                <span>100% Free Open Access</span>
              </div>
              <div className="flex items-center gap-1.5 text-foreground">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Cryptographically Verifiable</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Catalog Viewport */}
      <div className="container mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-8">
        
        {/* Search & Level Filter Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 glass-card p-3 sm:p-4 rounded-2xl">
          {/* Level Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {levelTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedLevel(tab.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200",
                  selectedLevel === tab.id
                    ? "bg-primary text-primary-foreground font-bold shadow-neon-blue"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="search"
              placeholder="Filter by keyword, skill, or topic..."
              className="pl-10 h-10 rounded-xl bg-background/80 border-border/80 focus-visible:ring-primary text-xs sm:text-sm"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        {/* Course Grid View */}
        <CourseGrid 
          courses={displayedCourses}
          loading={isLoading || isFetching}
        />

        {/* Pagination Navigation */}
        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-6">
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-xl gap-1 text-xs"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>

            <span className="text-xs sm:text-sm text-muted-foreground font-medium px-2">
              Page <strong className="text-foreground">{currentPage}</strong> of <strong className="text-foreground">{totalPages}</strong>
            </span>

            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-xl gap-1 text-xs"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

      </div>
    </div>
  );
};

export default CoursesPage;
