import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Globe2, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthProvider';
import { CertificateViewer } from '@/components/CertificateViewer';
import { CertificateCard } from '@/components/CertificateCard';
import { Link } from 'react-router-dom';
import { useCertificatesQuery } from '@/hooks/useEduFlowQueries';

const StudentCertificatesPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedCertificate, setSelectedCertificate] = useState<any | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // TanStack Query for certificates
  const { data, isLoading, isFetching, refetch } = useCertificatesQuery();

  const certificates = data?.certificates || [];

  const handleViewCertificate = (certificateId: string) => {
    const cert = certificates.find((c: any) => c._id === certificateId);
    if (cert) {
      setSelectedCertificate(cert);
      setIsViewerOpen(true);
    }
  };

  return (
    <div className="container py-12 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-slate-200/80 dark:border-white/10 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 border border-unesco-blue/20 mb-3">
            <Globe2 className="w-3.5 h-3.5" />
            <span>Academic Credentials Registry</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-white">
            My Verifiable Credentials
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Browse, inspect, and export all official diplomas conferred through the UNESCO EduSphere initiative.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-xl border-slate-200 dark:border-white/10 text-xs h-9 gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </Button>
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 glass-panel px-4 py-2 rounded-xl border border-slate-200/80 dark:border-white/10">
            {certificates.length} {certificates.length === 1 ? 'Credential Earned' : 'Credentials Earned'}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col justify-center items-center py-24 space-y-3">
          <div className="h-8 w-8 border-3 border-unesco-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Querying accredited student credentials...</p>
        </div>
      ) : certificates.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto border border-slate-200/80 dark:border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 grid place-items-center mx-auto mb-4">
            <Award className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-2">
            No Credentials Yet
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">
            Complete all lessons and quizzes in any accredited syllabus to unlock your verifiable UNESCO certificate.
          </p>
          <Button asChild className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md rounded-xl">
            <Link to="/courses">Browse Curricula</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((certificate: any) => (
            <CertificateCard
              key={certificate._id}
              certificate={certificate}
              onView={handleViewCertificate}
            />
          ))}
        </div>
      )}

      <CertificateViewer
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        certificate={selectedCertificate}
        userName={user?.name || ''}
      />
    </div>
  );
};

export default StudentCertificatesPage;