import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Play, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  title: string;
  isLessonCompleted?: boolean;
  onMarkComplete?: () => void;
}

export function VideoPlayer({ 
  isOpen, 
  onClose, 
  videoUrl, 
  title,
  isLessonCompleted = false,
  onMarkComplete
}: VideoPlayerProps) {
  // Convert YouTube / Google Drive / Direct links to safe iframe preview URLs
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    
    // YouTube Watch URL conversion (e.g., https://www.youtube.com/watch?v=XYZ)
    if (url.includes('youtube.com/watch')) {
      const videoIdMatch = url.match(/[?&]v=([^&]+)/);
      if (videoIdMatch && videoIdMatch[1]) {
        return `https://www.youtube.com/embed/${videoIdMatch[1]}?autoplay=1&rel=0`;
      }
    }
    
    // Short YouTube URL (e.g., https://youtu.be/XYZ)
    if (url.includes('youtu.be/')) {
      const shortId = url.split('youtu.be/')[1]?.split('?')[0];
      if (shortId) {
        return `https://www.youtube.com/embed/${shortId}?autoplay=1&rel=0`;
      }
    }

    // Google Drive format
    if (url.includes('drive.google.com/file/d/')) {
      const fileIdMatch = url.match(/\/d\/([^/]+)/);
      if (fileIdMatch && fileIdMatch[1]) {
        const fileId = fileIdMatch[1].split('/')[0].split('?')[0];
        return `https://drive.google.com/file/d/${fileId}/preview`;
      }
    }

    return url;
  };

  const embedUrl = getEmbedUrl(videoUrl);

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-[95vw] h-[85vh] p-0 bg-background/95 backdrop-blur-2xl border-primary/30 shadow-2xl rounded-2xl overflow-hidden flex flex-col">
        {/* Accessible Dialog Title for screen readers */}
        <DialogTitle className="sr-only">
          {title || "UNESCO Learning Video Player"}
        </DialogTitle>

        {/* Video Player Chrome Header */}
        <div className="px-4 py-3 bg-card/80 border-b border-border/80 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5 truncate pr-4">
            <div className="w-7 h-7 rounded-lg bg-primary/20 text-primary flex items-center justify-center flex-shrink-0">
              <Play className="w-3.5 h-3.5 fill-current" />
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs sm:text-sm font-display font-bold text-foreground truncate">
                {title}
              </span>
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-primary" />
                <span>UNESCO Open Learning Resource</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onMarkComplete && (
              <Button
                size="sm"
                variant={isLessonCompleted ? "outline" : "default"}
                onClick={onMarkComplete}
                className={cn(
                  "rounded-lg text-xs h-8 gap-1.5 font-semibold",
                  isLessonCompleted 
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20" 
                    : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                )}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isLessonCompleted ? "Completed" : "Mark Complete"}</span>
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
              onClick={onClose}
              aria-label="Close video player"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main Video Viewport */}
        <div className="relative flex-1 w-full bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted-foreground">
              <Sparkles className="w-10 h-10 text-primary mb-3" />
              <p className="text-sm font-medium">Video stream loading or external resource preview.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}