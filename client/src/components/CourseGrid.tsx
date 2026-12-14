import React, { useState } from 'react';
import { CourseCard, CourseProps } from '@/components/CourseCard';
import { Input } from '@/components/ui/input';
import { Search, Sparkles, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CourseGridProps {
  title?: string;
  description?: string;
  courses: CourseProps[];
  loading?: boolean;
  searchable?: boolean;
  variant?: 'default' | 'compact';
  className?: string;
}

export function CourseGrid({
  title,
  description,
  courses,
  loading = false,
  searchable = false,
  variant = 'default',
  className,
}: CourseGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredCourses = searchQuery.trim() !== '' 
    ? courses.filter(course => 
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : courses;

  return (
    <div className={cn("space-y-6", className)}>
      {(title || searchable) && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          {title && (
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>UNESCO Open Educational Resources</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
                {title}
              </h2>
              {description && (
                <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                  {description}
                </p>
              )}
            </div>
          )}
          
          {searchable && (
            <div className="relative w-full md:w-72 lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="search"
                placeholder="Search tracks, skills, or topics..."
                className="pl-10 h-10 rounded-xl bg-card/80 border-border/70 focus-visible:ring-primary text-xs sm:text-sm shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}
        </div>
      )}
      
      <div className={cn(
        "grid grid-cols-1",
        variant === 'compact' 
          ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6' 
          : 'sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7'
      )}>
        {loading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <CourseCard
              key={`skeleton-${index}`}
              loading={true}
              course={{} as CourseProps}
            />
          ))
        ) : filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))
        ) : (
          <div className="col-span-full py-16 sm:py-24 text-center px-4 glass-card rounded-2xl border border-border/80">
            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-sm">
              <Search className="h-8 w-8" />
            </div>
            <h3 className="text-lg sm:text-xl font-display font-bold text-foreground mb-1.5">
              No Learning Tracks Found
            </h3>
            <p className="text-muted-foreground text-xs sm:text-sm max-w-md mx-auto">
              No active courses match "{searchQuery}". Try exploring our general catalog or clearing your search term.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
