import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Globe, 
  Award, 
  BookOpen, 
  ShieldCheck, 
  Mail, 
  ExternalLink, 
  HeartHandshake,
  Sparkles
} from 'lucide-react';

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  return (
    <footer className={cn("mt-auto border-t border-border/60 bg-card/40 backdrop-blur-xl relative overflow-hidden", className)}>
      {/* Decorative Top Accent Glow Line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      
      <div className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Column 1: Organization Branding & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-neon-blue">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold text-lg text-foreground">
                    Edu<span className="unesco-gradient-text">Sphere</span>
                  </span>
                  <span className="px-1.5 py-0.2 text-[9px] font-extrabold uppercase tracking-widest rounded bg-primary/20 text-primary border border-primary/30">
                    UNESCO
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground tracking-wider uppercase font-medium">
                  Global Education Initiative
                </span>
              </div>
            </Link>
            
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Operated under the charter of the <strong>UNESCO Global Education Coalition</strong>. Dedicated to achieving <strong>UN Sustainable Development Goal 4 (SDG 4)</strong> by providing borderless, verifiable, and free digital learning for learners across 194 nations.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Cryptographically Verifiable Credentials</span>
            </div>
          </div>
          
          {/* Column 2: Academic Curriculum */}
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-sm text-foreground tracking-wider uppercase">
              Global Curriculum
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/courses" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <span>Quantum Computing</span>
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <span>Full-Stack Engineering</span>
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <span>AI & Data Sciences</span>
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <span>Digital Literacy for All</span>
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Column 3: Accreditation & Verification */}
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-sm text-foreground tracking-wider uppercase">
              Verification & Trust
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/verify-certificate" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-accent" />
                  <span>Verify Certificate ID</span>
                </Link>
              </li>
              <li>
                <Link to="/verify-certificate" className="hover:text-primary transition-colors">
                  <span>Public Registry Search</span>
                </Link>
              </li>
              <li>
                <span className="text-xs text-muted-foreground/80 block mt-2">
                  Compliant with IEEE and open digital credential standards.
                </span>
              </li>
            </ul>
          </div>
          
          {/* Column 4: Institutional Mandate */}
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-sm text-foreground tracking-wider uppercase">
              Mandate & Partners
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <span className="hover:text-foreground transition-colors cursor-pointer flex items-center gap-1">
                  <span>UN SDG 4 Framework</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </span>
              </li>
              <li>
                <span className="hover:text-foreground transition-colors cursor-pointer flex items-center gap-1">
                  <span>Human Rights Art. 26</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </span>
              </li>
              <li>
                <span className="hover:text-foreground transition-colors cursor-pointer flex items-center gap-1">
                  <span>Open Educational Resources</span>
                </span>
              </li>
            </ul>
          </div>

        </div>
        
        <Separator className="my-8 bg-border/60" />
        
        {/* Bottom Banner */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span>© 2026 <strong>UNESCO EduSphere</strong> Global Education Coalition. Open-access initiative for worldwide digital literacy.</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-primary transition-colors">Accessibility Policy</Link>
            <Link to="/" className="hover:text-primary transition-colors">Data Privacy</Link>
            <Link to="/" className="hover:text-primary transition-colors">Open License Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
