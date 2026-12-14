import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Award, Download, Shield, X, Globe2, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

interface CertificateViewerProps {
  isOpen: boolean;
  onClose: () => void;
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
  } | null;
  userName: string;
}

export function CertificateViewer({ isOpen, onClose, certificate, userName }: CertificateViewerProps) {
  const certificateRef = useRef<HTMLDivElement>(null);
  
  if (!certificate) return null;
  
  const formattedDate = new Date(certificate.issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const courseName = certificate.courseId?.title || certificate.courseName;
  
  const handleDownload = async () => {
    if (!certificateRef.current) return;
    
    try {
      toast.info("Rendering high-resolution credential PDF...");
      
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('portrait', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      
      const fileName = `UNESCO_${userName.replace(/\s+/g, '_')}_${courseName.replace(/\s+/g, '_')}_Certificate.pdf`;
      pdf.save(fileName);
      
      toast.success("UNESCO Certificate downloaded successfully!");
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error("Failed to generate PDF. Opening browser print preview...");
      window.print();
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl glass-panel border border-white/20 p-6 md:p-8">
        <DialogHeader>
          <DialogTitle className="text-center font-display text-xl">
            Verifiable Academic Diploma
          </DialogTitle>
        </DialogHeader>
        
        {/* Printable/Exportable Certificate Frame */}
        <div 
          ref={certificateRef}
          className="p-8 md:p-12 border-8 border-double border-unesco-blue/40 rounded-xl bg-white text-slate-900 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle watermark in background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none">
            <Globe2 className="w-96 h-96 text-unesco-blue" />
          </div>

          <div className="text-center relative z-10">
            {/* Header / Seal */}
            <div className="flex justify-center mb-3">
              <div className="w-16 h-16 rounded-full bg-unesco-blue text-white grid place-items-center shadow-md">
                <Globe2 className="h-9 w-9" />
              </div>
            </div>

            <p className="text-xs uppercase tracking-widest font-bold text-unesco-blue">
              United Nations Educational, Scientific and Cultural Organization
            </p>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-serif text-slate-900 mt-1 mb-1">
              UNESCO EduSphere Global Initiative
            </h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-6 font-semibold">
              Sustainable Development Goal 4 • Quality Education for All
            </p>

            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-unesco-blue to-transparent mx-auto mb-6" />

            <p className="text-sm italic text-slate-600 mb-2">This is to officially certify that</p>
            <h2 className="text-3xl md:text-4xl font-extrabold font-serif text-unesco-navy tracking-wide mb-3">
              {userName}
            </h2>
            <p className="text-sm text-slate-600 mb-2 max-w-md mx-auto">
              has completed all academic milestones and examinations in full compliance with international open curriculum benchmarks for
            </p>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 font-sans mt-3 mb-2 underline decoration-unesco-blue decoration-2 underline-offset-4">
              {courseName}
            </h3>
            <p className="text-xs text-slate-500 mt-4 font-medium">
              Conferred on <span className="font-semibold text-slate-700">{formattedDate}</span>
            </p>
          </div>
          
          {/* Footer verification & seals */}
          <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end pt-8 mt-8 border-t border-slate-300 relative z-10 gap-4">
            <div className="text-left">
              <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">Credential Verification Identifier</p>
              <p className="text-xs font-mono font-bold text-slate-900 select-all">{certificate.certificateNumber}</p>
              <Link 
                to={`/verify-certificate?id=${encodeURIComponent(certificate.certificateNumber)}`}
                className="text-xs text-unesco-blue hover:underline flex items-center gap-1 mt-1 font-medium"
                target="_blank"
                onClick={(e) => e.stopPropagation()}
              >
                <Shield className="h-3 w-3" />
                <span>Verify in UNESCO Public Registry</span>
              </Link>
            </div>

            <div className="text-center sm:text-right">
              <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 mb-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span className="font-semibold">Cryptographically Verified</span>
              </div>
              <p className="text-xs font-bold text-slate-900">UNESCO EduSphere Academic Board</p>
              <p className="text-[10px] text-slate-500">Registry Stamp • {currentDate}</p>
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex flex-row justify-between sm:justify-between items-center gap-2 mt-4">
          <Button variant="outline" onClick={onClose} className="border-white/20">
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
          <Button onClick={handleDownload} className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md">
            <Download className="h-4 w-4 mr-2" />
            Export Certificate PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}