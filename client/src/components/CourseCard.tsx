import React from 'react';
import { Link } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  PlayCircle, 
  Clock, 
  BookOpen, 
  CheckCircle2, 
  Award, 
  Users, 
  Sparkles,
  ShieldCheck 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CourseProps {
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
  showProgress?: boolean;
  isCompleted?: boolean;
}

interface CourseCardProps {
  course: CourseProps;
  loading?: boolean;
  variant?: 'default' | 'horizontal';
  className?: string;
  showProgress?: boolean;
}

export function CourseCard({ 
  course, 
  loading = false, 
  variant = 'default', 
  className,
  showProgress = false 
}: CourseCardProps) {
  const isCompleted = course.isCompleted || (course.progress === 100);

  if (loading) {
    return (
      <div className={cn(
        "glass-card relative overflow-hidden rounded-2xl border border-border/60 animate-pulse shimmer-effect",
        variant === 'horizontal' ? "flex flex-col sm:flex-row gap-4" : "flex flex-col",
        className
      )}>
        <div className={cn("bg-muted/80", variant === 'horizontal' ? "w-full sm:w-1/3 h-48" : "w-full h-48")} />
        <div className="p-5 flex-1 space-y-3">
          <div className="h-5 bg-muted/80 rounded-md w-3/4" />
          <div className="h-4 bg-muted/80 rounded-md w-1/2" />
          <div className="h-14 bg-muted/60 rounded-md w-full" />
          <div className="flex justify-between pt-2">
            <div className="h-4 bg-muted/80 rounded w-1/4" />
            <div className="h-4 bg-muted/80 rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link 
      to={`/course-detail/${course.id}`}
      className={cn(
        "group glass-card card-glow relative flex flex-col rounded-2xl overflow-hidden border border-border/70",
        "transition-all duration-300 hover:border-primary/50 hover:shadow-neon-blue hover:-translate-y-1.5",
        variant === 'horizontal' ? "sm:flex-row" : "flex-col",
        className
      )}
      data-title={course.title}
    >
      {/* Top Completion/Enrolled Banner */}
      {isCompleted ? (
        <div className="absolute top-0 inset-x-0 bg-emerald-500/90 text-white text-[11px] font-bold py-1 px-3 z-20 flex items-center justify-center gap-1.5 backdrop-blur-md">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Credential Completed • Certified</span>
        </div>
      ) : course.isEnrolled ? (
        <div className="absolute top-0 inset-x-0 bg-primary/90 text-white text-[11px] font-bold py-1 px-3 z-20 flex items-center justify-center gap-1.5 backdrop-blur-md shadow-sm">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Active Study Track</span>
        </div>
      ) : null}

      {/* Course Thumbnail Viewport */}
      <div className={cn(
        "relative overflow-hidden bg-muted",
        variant === 'horizontal' ? "w-full sm:w-2/5 h-48 sm:h-auto" : "w-full h-48 sm:h-52",
        (course.isEnrolled || isCompleted) ? "pt-4" : ""
      )}>
        <img 
          src={course.thumbnailUrl} 
          alt={course.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Subtle Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <Badge className="bg-primary/90 text-white backdrop-blur-md border border-white/20 text-[10px] font-semibold px-2 py-0.5">
            UNESCO Track
          </Badge>
          {course.isPopular && (
            <Badge variant="secondary" className="bg-amber-500/90 text-white text-[10px] font-semibold px-2 py-0.5 backdrop-blur-md">
              High Impact
            </Badge>
          )}
          {course.isNew && (
            <Badge className="bg-accent/90 text-black text-[10px] font-bold px-2 py-0.5 backdrop-blur-md">
              New
            </Badge>
          )}
        </div>

        {/* Level Tag (Bottom Left of Thumbnail) */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/10 flex items-center gap-1">
            <Award className="w-3 h-3 text-accent" />
            <span>{course.category || 'All Levels'}</span>
          </span>
        </div>

        {/* Hover Holographic Play Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-primary/20 backdrop-blur-xs">
          <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-neon-blue transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <PlayCircle className="w-7 h-7" />
          </div>
        </div>
      </div>
      
      {/* Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span className="font-medium text-primary/90 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>UN SDG 4 Certified</span>
            </span>
            <span className="truncate max-w-[140px] text-right">
              {course.instructor}
            </span>
          </div>

          <h3 className="font-display font-bold text-base sm:text-lg leading-snug line-clamp-2 text-foreground group-hover:text-primary transition-colors">
            {course.title}
          </h3>
          
          <p className="text-muted-foreground text-xs sm:text-sm line-clamp-2 mt-2 leading-relaxed">
            {course.description}
          </p>
        </div>
        
        {/* Footer Meta Details */}
        <div className="pt-2 border-t border-border/50 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>{course.duration}</span>
            </div>
            <div className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-primary" />
              <span>{course.lessonsCount} lessons</span>
            </div>
            {course.studentsCount !== undefined && (
              <div className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-accent" />
                <span>{course.studentsCount}</span>
              </div>
            )}
          </div>
          
          {/* Progress Bar (when enrolled) */}
          {course.progress !== undefined && (showProgress || course.showProgress) && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                <span>Progress Milestone</span>
                <span className="text-primary font-bold">{course.progress}%</span>
              </div>
              <Progress value={course.progress} className="h-1.5 bg-muted rounded-full overflow-hidden" />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
