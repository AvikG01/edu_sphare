import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Globe, Award, ShieldCheck, BookOpen, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function HeroSection({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden py-16 sm:py-24 lg:py-32 ambient-glow", className)}>
      {/* Background Subtle Grid Canvas */}
      <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />

      <div className="relative container mx-auto px-4 sm:px-6 z-10">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          
          {/* Left Column: Mission Headline & Action CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-primary/10 border border-primary/25 text-primary backdrop-blur-md">
              <Globe className="w-3.5 h-3.5 animate-pulse" />
              <span>United Nations SDG 4 • Global Open Education</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-foreground leading-[1.1]">
              Universal Learning for <br className="hidden sm:inline" />
              <span className="unesco-gradient-text">Human Potential</span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
              A high-impact open learning infrastructure bridging digital literacy, quantum sciences, and modern engineering across 194 member states. 100% open, tuition-free, and cryptographically verified.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Button asChild size="lg" className="h-12 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-neon-blue gap-2 w-full sm:w-auto">
                <Link to="/courses">
                  <span>Explore Open Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              <Button asChild size="lg" variant="outline" className="h-12 px-6 rounded-xl glass-card font-semibold gap-2 border-border/80 w-full sm:w-auto hover:bg-muted/50">
                <Link to="/verify-certificate">
                  <Award className="w-4 h-4 text-accent" />
                  <span>Verify Credentials</span>
                </Link>
              </Button>
            </div>

            {/* Global Coalition Figures */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-muted-foreground font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>194 Member States Aligned</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                <span>Zero Tuition Barriers</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Accredited Certificates</span>
              </div>
            </div>
          </div>

          {/* Right Column: Holographic Glass Display */}
          <div className="lg:col-span-5 relative flex justify-center">
            {/* Ambient Background Sphere Glow */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-primary/20 via-accent/15 to-transparent blur-2xl -z-10" />

            <div className="w-full max-w-md glass-card rounded-3xl p-6 sm:p-8 border border-primary/30 shadow-2xl relative space-y-6">
              
              {/* Top Banner Tag */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-primary/20 text-primary flex items-center justify-center font-bold">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-foreground block">UNESCO Global Hub</span>
                    <span className="text-[10px] text-muted-foreground">Digital Knowledge Registry</span>
                  </div>
                </div>
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Central Holographic Metric */}
              <div className="p-5 rounded-2xl bg-card/80 border border-border/60 text-center space-y-1">
                <span className="text-3xl sm:text-4xl font-display font-extrabold text-primary">
                  100% Free
                </span>
                <p className="text-xs text-muted-foreground font-medium">
                  Open Educational Resources (OER) for Worldwide Learners
                </p>
              </div>

              {/* Three Pillars List */}
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-3 rounded-xl bg-background/50 border border-border/60 flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-foreground truncate">Self-Paced Curriculum</p>
                    <p className="text-muted-foreground text-[11px] truncate">Comprehensive interactive video modules</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-background/50 border border-border/60 flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 text-accent flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-foreground truncate">AI Academic Mentorship</p>
                    <p className="text-muted-foreground text-[11px] truncate">24/7 intelligent tutoring & guidance</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-background/50 border border-border/60 flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-amber-400/10 text-amber-500 flex items-center justify-center flex-shrink-0">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-foreground truncate">Verified Digital Credential</p>
                    <p className="text-muted-foreground text-[11px] truncate">Cryptographically authenticated PDF diplomas</p>
                  </div>
                </div>
              </div>

              {/* Live Student Counter */}
              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <span>Enrolling Worldwide</span>
                </span>
                <span className="font-bold text-foreground">SDG 4 Compliant</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
