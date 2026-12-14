import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Globe2, ShieldCheck, ArrowRight } from 'lucide-react';

interface CertificateCardProps {
  certificate: {
    _id: string;
    courseName: string;
    certificateNumber: string;
    issueDate: string;
    courseId?: {
      _id: string;
      title?: string;
      thumbnail?: string;
    };
  };
  onView?: (certificateId: string) => void;
}

export function CertificateCard({ certificate, onView }: CertificateCardProps) {
  const formattedDate = new Date(certificate.issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  
  const courseName = certificate.courseId?.title || certificate.courseName;
  
  const handleViewCertificate = () => {
    if (onView) {
      onView(certificate._id);
    }
  };
  
  return (
    <Card className="glass-card overflow-hidden border border-slate-200/80 dark:border-white/10 hover:border-unesco-blue/40 transition-all duration-300 h-full flex flex-col group hover:-translate-y-1">
      <div className="bg-gradient-to-br from-unesco-blue/10 via-cyan-500/10 to-transparent p-5 flex items-center justify-between border-b border-slate-200/60 dark:border-white/10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-unesco-blue to-cyan-500 text-white grid place-items-center shadow-md shadow-unesco-blue/20">
          <Globe2 className="h-5 w-5" />
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-3 h-3" />
          Verified
        </span>
      </div>

      <CardContent className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[11px] font-semibold text-unesco-blue dark:text-cyan-400 uppercase tracking-wider block mb-1">
            UNESCO EduSphere Credential
          </span>
          <h4 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 mb-3">
            {courseName}
          </h4>
        </div>
        
        <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Conferred</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{formattedDate}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span>Serial</span>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
              {certificate.certificateNumber}
            </span>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full text-xs font-semibold glass-panel border-unesco-blue/30 text-unesco-blue dark:text-cyan-400 hover:bg-unesco-blue hover:text-white transition-all flex items-center justify-center gap-1.5" 
            onClick={handleViewCertificate}
          >
            <span>View Certificate</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}