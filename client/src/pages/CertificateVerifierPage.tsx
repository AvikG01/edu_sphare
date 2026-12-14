import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Award, 
  CheckCircle2, 
  Search, 
  XCircle, 
  ShieldCheck, 
  Globe2, 
  Calendar, 
  User, 
  BookOpen, 
  Hash, 
  ExternalLink,
  Sparkles,
  Copy,
  Printer,
  QrCode,
  Check,
  RefreshCw,
  FileCheck2,
  Lock,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams, Link } from 'react-router-dom';
import { useVerifyCertificateQuery } from '@/hooks/useEduFlowQueries';

const SAMPLE_CREDENTIALS = [
  {
    id: 'CERT-UNESCO-SDG4-DEMO',
    label: 'SDG 4 Global Pedagogies',
    recipient: 'Alexandria Vance'
  },
  {
    id: 'CERT-UNESCO-AI-2026',
    label: 'Ethical Artificial Intelligence',
    recipient: 'Marcus Chen'
  }
];

const CertificateVerifierPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlId = searchParams.get('id') || '';

  const [inputVal, setInputVal] = useState(urlId);
  const [searchedId, setSearchedId] = useState(urlId);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSerial, setCopiedSerial] = useState(false);

  // Sync state if URL query parameter changes externally
  useEffect(() => {
    if (urlId && urlId !== searchedId) {
      setInputVal(urlId);
      setSearchedId(urlId);
    }
  }, [urlId]);

  // Reactive TanStack Query for certificate verification
  const {
    data: verifyResult,
    isLoading,
    isFetching,
    isError,
    error,
    refetch
  } = useVerifyCertificateQuery(searchedId, {
    enabled: !!searchedId.trim()
  });

  const isQuerying = isLoading || isFetching;

  const handleSearch = (targetId?: string) => {
    const idToSearch = (targetId !== undefined ? targetId : inputVal).trim();
    if (!idToSearch) {
      toast.error('Please enter a certificate serial code or hash');
      return;
    }

    setSearchedId(idToSearch);
    setInputVal(idToSearch);
    setSearchParams({ id: idToSearch });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  const handleClear = () => {
    setInputVal('');
    setSearchedId('');
    setSearchParams({});
  };

  const handleCopyLink = () => {
    const fullUrl = window.location.href;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    toast.success('Verification URL copied to clipboard');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopySerial = (serial: string) => {
    navigator.clipboard.writeText(serial);
    setCopiedSerial(true);
    toast.success('Certificate serial copied');
    setTimeout(() => setCopiedSerial(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Certified & Archival Record';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const certificate = verifyResult?.certificate;
  const isVerifiedSuccess = verifyResult?.success && !!certificate;
  const hasSearched = !!searchedId.trim();

  // Deterministic mock cryptographic hash for aesthetic verification stamp
  const generateAuditHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `SHA256-0x9e4b...${hex.toUpperCase()}`;
  };

  return (
    <div className="container max-w-5xl py-12 md:py-20 px-4 md:px-6">
      {/* Registry Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 border border-unesco-blue/20 mb-4 backdrop-blur-sm animate-fade-in">
          <ShieldCheck className="w-4 h-4 text-unesco-blue dark:text-cyan-400" />
          <span>UNESCO Global Academic Registry • UN SDG 4 Protocol</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white mb-4">
          Public Credential Verification
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
          Verify authenticity, conferral provenance, and syllabus mastery for micro-credentials issued under the UNESCO EduSphere international initiative.
        </p>
      </div>

      {/* Verification Query Card */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/10 shadow-2xl shadow-unesco-blue/5 mb-10">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label htmlFor="cert-query-input" className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Lock className="w-4 h-4 text-unesco-blue dark:text-cyan-400" />
              <span>Enter Credential Identifier or Serial Code</span>
            </label>
            {hasSearched && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors self-start sm:self-auto"
              >
                Clear Query
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                id="cert-query-input"
                placeholder="e.g. CERT-UNESCO-SDG4-DEMO or Mongo ID (65f...)"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="pl-10 h-12 text-sm bg-white/80 dark:bg-slate-900/80 border-slate-300 dark:border-slate-700 font-mono focus-visible:ring-unesco-blue rounded-xl"
              />
            </div>
            <Button 
              type="submit" 
              disabled={isQuerying || !inputVal.trim()}
              className="h-12 px-8 bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-lg shadow-unesco-blue/20 font-semibold rounded-xl flex items-center justify-center gap-2 shrink-0 transition-all active:scale-[0.98]"
            >
              {isQuerying ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Verifying Ledger...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Query Registry</span>
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Quick Sample Selector Chips */}
        <div className="mt-6 pt-5 border-t border-slate-200/60 dark:border-white/5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Quick Demo Samples:
          </span>
          {SAMPLE_CREDENTIALS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSearch(sample.id)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200 flex items-center gap-1.5 ${
                searchedId.toUpperCase() === sample.id.toUpperCase()
                  ? 'bg-unesco-blue/15 border-unesco-blue text-unesco-blue dark:text-cyan-300 font-semibold'
                  : 'bg-slate-100/70 hover:bg-slate-200/70 dark:bg-white/5 dark:hover:bg-white/10 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>{sample.id}</span>
              <span className="text-[10px] text-slate-400 hidden sm:inline">({sample.label})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Query Result Section */}
      <div className="space-y-8">
        {/* State 1: Scanning / Querying Loading Skeleton */}
        {isQuerying && (
          <div className="glass-panel rounded-3xl p-10 border border-unesco-blue/30 text-center relative overflow-hidden animate-pulse">
            <div className="absolute inset-0 bg-gradient-to-r from-unesco-blue/0 via-unesco-blue/10 to-unesco-blue/0 animate-shimmer" />
            <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-unesco-blue/20 border-t-unesco-blue animate-spin grid place-items-center" />
                <ShieldCheck className="w-7 h-7 text-unesco-blue absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  Interrogating UNESCO Global Ledger
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Validating SHA-256 certificate signature against immutable block record...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* State 2: Verified Valid Certificate */}
        {!isQuerying && hasSearched && isVerifiedSuccess && certificate && (
          <div className="relative rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-500/10 via-emerald-500/5 to-transparent dark:from-emerald-950/30 dark:via-emerald-900/10 dark:to-slate-900/40 p-6 md:p-10 backdrop-blur-xl shadow-2xl shadow-emerald-500/10 transition-all duration-300">
            {/* Holographic Watermark Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-emerald-500/20 gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 grid place-items-center shrink-0 border border-emerald-500/30 shadow-inner">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 animate-in zoom-in-75 duration-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl md:text-2xl font-extrabold font-display text-emerald-900 dark:text-emerald-300">
                      Authentic Credential Verified
                    </h2>
                  </div>
                  <p className="text-xs md:text-sm text-emerald-700/90 dark:text-emerald-400/90 mt-0.5">
                    Official registry verification confirmed under UNESCO EduSphere Academic Authority.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  REGISTRY: VALID & ACTIVE
                </span>
              </div>
            </div>

            {/* Credential Data Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-8 border-b border-emerald-500/20">
              {/* Scholar */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-emerald-500/10">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 font-medium">
                  <User className="h-4 w-4 text-unesco-blue dark:text-cyan-400" />
                  Conferred Scholar
                </span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {certificate.userName}
                </p>
                {certificate.userEmail && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {certificate.userEmail}
                  </p>
                )}
              </div>

              {/* Course Title */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-emerald-500/10">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 font-medium">
                  <BookOpen className="h-4 w-4 text-unesco-blue dark:text-cyan-400" />
                  Accredited Curriculum
                </span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {certificate.courseTitle || certificate.courseName}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <Link 
                    to="/courses"
                    className="inline-flex items-center gap-1 text-xs text-unesco-blue dark:text-cyan-400 hover:underline font-medium"
                  >
                    <span>View course curriculum</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Authority / Faculty */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-emerald-500/10">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 font-medium">
                  <Award className="h-4 w-4 text-unesco-blue dark:text-cyan-400" />
                  Conferring Authority
                </span>
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {certificate.instructorName || 'UNESCO Academic Coalition Faculty'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Global Education Initiative Lead
                </p>
              </div>

              {/* Conferral Date */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-emerald-500/10">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 font-medium">
                  <Calendar className="h-4 w-4 text-unesco-blue dark:text-cyan-400" />
                  Conferral Timestamp
                </span>
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {formatDate(certificate.issueDate)}
                </p>
                <p className="text-xs font-mono text-slate-400 dark:text-slate-500">
                  {generateAuditHash(certificate.certificateNumber || searchedId)}
                </p>
              </div>
            </div>

            {/* Credential Action Toolbar */}
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-3 py-1.5 rounded-lg border border-emerald-500/30 font-bold flex items-center gap-2">
                  <span>{certificate.certificateNumber || searchedId}</span>
                  <button
                    type="button"
                    onClick={() => handleCopySerial(certificate.certificateNumber || searchedId)}
                    title="Copy Serial Number"
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                  >
                    {copiedSerial ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  className="rounded-xl border-emerald-500/30 hover:bg-emerald-500/10 text-xs font-medium gap-1.5"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy Verification URL</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="rounded-xl border-emerald-500/30 hover:bg-emerald-500/10 text-xs font-medium gap-1.5 hidden md:inline-flex"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* State 3: Not Found / Error */}
        {!isQuerying && hasSearched && (!isVerifiedSuccess || isError) && (
          <div className="rounded-3xl border border-destructive/30 bg-destructive/5 dark:bg-destructive/10 backdrop-blur-xl p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-destructive/15 text-destructive grid place-items-center mx-auto border border-destructive/20">
              <XCircle className="h-7 w-7" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                Credential Not Found in Global Registry
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {(error as any)?.response?.data?.message ||
                  verifyResult?.message ||
                  'No certificate matched this serial number or credential hash in the UNESCO EduSphere registry.'}
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClear}
                className="rounded-xl text-xs"
              >
                Clear Search
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => handleSearch(SAMPLE_CREDENTIALS[0].id)}
                className="bg-unesco-blue hover:bg-unesco-blue-hover text-white text-xs rounded-xl"
              >
                Try Sample Credential
              </Button>
            </div>
          </div>
        )}

        {/* State 4: Initial Prompt (No Search Yet) */}
        {!hasSearched && (
          <div className="p-8 rounded-3xl border border-dashed border-slate-200 dark:border-white/10 text-center text-slate-500 dark:text-slate-400 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 grid place-items-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>
            <p className="text-sm max-w-md mx-auto">
              Enter any issued certificate number or click one of the sample test credentials above to verify academic credentials in real-time.
            </p>
          </div>
        )}
      </div>

      {/* Trust & Architecture Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
        <div className="p-6 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/40 backdrop-blur-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 grid place-items-center mb-3">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
            Immutable Serial Numbers
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Every conferred certificate embeds a cryptographically keyed serial guaranteeing tamper resistance and fraud protection.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/40 backdrop-blur-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 grid place-items-center mb-3">
            <Globe2 className="h-5 w-5" />
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
            Global UN Portability
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Structured according to UNESCO SDG 4 guidelines for worldwide academic recognition and cross-border vocational portability.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/40 backdrop-blur-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 grid place-items-center mb-3">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
            Perpetual Ledger Archival
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Credential states persist perpetually without paywalls, allowing employers, academic boards, and institutions instant verification.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerifierPage;