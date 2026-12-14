import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthProvider';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { 
  AlertCircle, 
  BookOpen, 
  Camera, 
  GraduationCap, 
  LoaderCircle, 
  User as UserIcon,
  Globe2, 
  Award, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  Mail, 
  MapPin, 
  Phone,
  FileCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { fileToBase64, validateImageFile } from '@/lib/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CertificateCard } from '@/components/CertificateCard';
import { CertificateViewer } from '@/components/CertificateViewer';
import api from '@/lib/api';

const ProfilePage = () => {
  const { user, setUser, tokenExpiry } = useAuth();
  const navigate = useNavigate();
  const { role } = useParams<{ role: string }>();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const [certificates, setCertificates] = useState<any[]>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const [statistics, setStatistics] = useState({
    enrolledCoursesCount: 0,
    completedCoursesCount: 0,
    certificatesCount: 0,
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form values
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setPhone(user.phone || '');
      setLocation(user.location || '');
      setAvatarPreview(user.avatarUrl || user.photoURL || null);
      
      fetchUserStats();
      fetchCertificates();
    }
  }, [user]);

  const fetchUserStats = async () => {
    try {
      const statsEndpoint = user?.role === 'admin' 
        ? '/users/admin/dashboard-stats' 
        : '/users/student/dashboard-stats';
      
      const response = await api.get(statsEndpoint);
      if (response.data?.success && response.data?.stats) {
        setStatistics({
          enrolledCoursesCount: response.data.stats.enrolledCourses || response.data.stats.enrolledCoursesCount || 0,
          completedCoursesCount: response.data.stats.completedCourses || response.data.stats.completedCoursesCount || 0,
          certificatesCount: response.data.stats.certificatesEarned || response.data.stats.certificatesCount || 0,
        });
      }
    } catch (error) {
      console.warn('Failed to load stats:', error);
    }
  };

  const fetchCertificates = async () => {
    try {
      const response = await api.get('/certificates');
      if (response.data?.success && response.data?.certificates) {
        setCertificates(response.data.certificates);
      }
    } catch (e) {
      console.warn('Failed to load certificates:', e);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setIsLoading(true);
      if (!name.trim()) {
        toast.error('Name cannot be empty');
        setIsLoading(false);
        return;
      }
      
      const userData = {
        name: name.trim(),
        email,
        bio,
        phone,
        location,
        avatarUrl: avatarPreview,
      };
      
      const response = await api.put('/users/profile', userData);
      
      if (response.data?.success) {
        const updatedUser = { ...user, ...userData };
        setUser(updatedUser as any);
        localStorage.setItem('eduflow-user', JSON.stringify(updatedUser));
        toast.success('Scholar profile updated successfully');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile', {
        description: error?.response?.data?.message || error?.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const validation = validateImageFile(file);
    if (!validation.isValid) {
      setUploadError(validation.message || 'Invalid image file format');
      return;
    }
    
    try {
      setIsLoading(true);
      const base64Image = await fileToBase64(file);
      setAvatarPreview(base64Image);
      
      const response = await api.put('/users/avatar', { avatar: base64Image });
      if (response.data?.user) {
        const updatedUser = response.data.user;
        setUser(updatedUser);
        localStorage.setItem('eduflow-user', JSON.stringify(updatedUser));
      }
      toast.success('Profile avatar updated');
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Failed to update avatar');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAvatar = async () => {
    setIsLoading(true);
    setUploadError(null);
    try {
      const response = await api.delete('/users/avatar');
      setAvatarPreview(null);
      if (response.data?.user) {
        const updatedUser = response.data.user;
        setUser(updatedUser);
        localStorage.setItem('eduflow-user', JSON.stringify(updatedUser));
      }
      toast.success('Profile avatar removed');
    } catch (error) {
      console.error('Error removing avatar:', error);
      toast.error('Failed to remove avatar');
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (userName: string): string => {
    return userName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const handleViewCertificate = (certificateId: string) => {
    const cert = certificates.find((c) => c._id === certificateId);
    if (cert) {
      setSelectedCertificate(cert);
      setIsViewerOpen(true);
    }
  };

  const formattedExpiry = tokenExpiry
    ? new Date(tokenExpiry).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Session Active';

  return (
    <div className="container py-10 max-w-7xl">
      {/* Profile Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 mb-8 relative overflow-hidden shadow-lg shadow-unesco-blue/5">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-unesco-blue/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 border border-unesco-blue/20 mb-2">
              <Globe2 className="w-3.5 h-3.5" />
              <span>UNESCO EduSphere Scholar Profile</span>
            </div>
            <h1 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">
              Academic Identity & Credentials
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Manage your verified learner profile, cryptographic tokens, and institutional records.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              JWT Auth Valid ({formattedExpiry})
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Scholar Card */}
        <div className="space-y-6">
          <Card className="glass-panel border border-slate-200/80 dark:border-white/10 overflow-hidden shadow-md">
            <CardContent className="pt-8">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-5">
                  <div className="w-28 h-28 rounded-2xl bg-gradient-to-tr from-unesco-blue to-cyan-500 p-0.5 shadow-xl">
                    <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden">
                      {avatarPreview || user?.avatarUrl || user?.photoURL ? (
                        <img 
                          src={avatarPreview || user?.avatarUrl || user?.photoURL} 
                          alt={user?.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl font-bold font-display text-white">
                          {getInitials(user?.name || 'Scholar')}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button 
                    size="icon" 
                    variant="secondary" 
                    className="absolute -bottom-2 -right-2 rounded-xl h-9 w-9 bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md"
                    onClick={handleAvatarUploadClick}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>

                {uploadError && (
                  <Alert variant="destructive" className="mb-4 text-xs">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{uploadError}</AlertDescription>
                  </Alert>
                )}

                {(avatarPreview || user?.avatarUrl || user?.photoURL) && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleRemoveAvatar}
                    disabled={isLoading}
                    className="mb-3 text-xs text-rose-500 hover:text-rose-600"
                  >
                    Remove Custom Picture
                  </Button>
                )}

                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">{user?.name}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mb-3">{user?.email}</p>

                <Badge className="bg-unesco-blue/20 text-unesco-blue dark:text-cyan-300 border-unesco-blue/30 px-3 py-1 text-xs">
                  {user?.role === 'admin' ? 'UNESCO Education Administrator' : 'Accredited Global Scholar'}
                </Badge>

                {/* Micro Metric Blocks */}
                <div className="grid grid-cols-2 gap-3 w-full mt-6 pt-6 border-t border-slate-200/60 dark:border-white/5">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-white/5">
                    <BookOpen className="h-5 w-5 text-unesco-blue dark:text-cyan-400 mx-auto mb-1" />
                    <div className="text-lg font-bold font-display text-slate-900 dark:text-white">
                      {statistics.enrolledCoursesCount}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">Curricula</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-white/5">
                    <Award className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                    <div className="text-lg font-bold font-display text-slate-900 dark:text-white">
                      {certificates.length || statistics.certificatesCount}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">Diplomas</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Institutional Metadata Card */}
          <Card className="glass-panel border border-slate-200/80 dark:border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-unesco-blue dark:text-cyan-400" />
                <span>Institutional Credentials</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Learner Hash ID</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded block truncate">
                  {user?.id || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Assigned Authorization Tier</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                  {user?.role || 'student'} (SDG 4 Learner)
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Registry Status</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Authenticated & Synced
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Settings and Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="glass-panel p-1.5 rounded-2xl border border-slate-200/80 dark:border-white/10 mb-6 grid grid-cols-3">
              <TabsTrigger value="personal" className="rounded-xl text-xs sm:text-sm font-semibold">
                Scholar Profile
              </TabsTrigger>
              <TabsTrigger value="contact" className="rounded-xl text-xs sm:text-sm font-semibold">
                Contact & Regional
              </TabsTrigger>
              <TabsTrigger value="certificates" className="rounded-xl text-xs sm:text-sm font-semibold">
                Diplomas ({certificates.length})
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Personal Profile */}
            <TabsContent value="personal" className="space-y-6">
              <Card className="glass-panel border border-slate-200/80 dark:border-white/10">
                <CardHeader>
                  <CardTitle className="font-display text-lg">Personal Details</CardTitle>
                  <CardDescription>
                    Information used on official UNESCO completion certificates
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Legal / Academic Full Name</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. Jane Doe"
                        className="bg-white/70 dark:bg-slate-900/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Registered Email</Label>
                      <Input
                        id="email"
                        value={email}
                        disabled
                        className="bg-slate-100 dark:bg-slate-800 font-mono text-slate-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Academic Background / Bio</Label>
                    <textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Share your academic interests, focus areas, or regional affiliation..."
                      className="w-full p-3 text-sm min-h-[120px] rounded-xl border border-input bg-white/70 dark:bg-slate-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unesco-blue"
                    />
                  </div>
                </CardContent>
                <div className="px-6 py-4 border-t border-slate-200/60 dark:border-white/5 flex justify-end">
                  <Button 
                    onClick={handleSaveProfile} 
                    disabled={isLoading}
                    className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md font-semibold"
                  >
                    {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Save Scholar Profile
                  </Button>
                </div>
              </Card>
            </TabsContent>

            {/* Tab 2: Contact & Regional */}
            <TabsContent value="contact" className="space-y-6">
              <Card className="glass-panel border border-slate-200/80 dark:border-white/10">
                <CardHeader>
                  <CardTitle className="font-display text-lg">Contact & Regional Details</CardTitle>
                  <CardDescription>
                    Used for localized scholarship notices and international coalition verification
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone / Telecommunication</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                          id="phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 555-0199"
                          className="pl-9 bg-white/70 dark:bg-slate-900/60"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Country / Region</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                          id="location"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Geneva, Switzerland"
                          className="pl-9 bg-white/70 dark:bg-slate-900/60"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <div className="px-6 py-4 border-t border-slate-200/60 dark:border-white/5 flex justify-end">
                  <Button 
                    onClick={handleSaveProfile} 
                    disabled={isLoading}
                    className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md font-semibold"
                  >
                    {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Save Regional Information
                  </Button>
                </div>
              </Card>
            </TabsContent>

            {/* Tab 3: Certificates */}
            <TabsContent value="certificates">
              {certificates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {certificates.map((cert) => (
                    <CertificateCard 
                      key={cert._id}
                      certificate={cert}
                      onView={handleViewCertificate}
                    />
                  ))}
                </div>
              ) : (
                <Card className="glass-panel border border-slate-200/80 dark:border-white/10 p-10 text-center">
                  <Award className="h-12 w-12 text-amber-500 mx-auto mb-3" />
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                    No Diplomas Recorded
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                    Complete all modules and interactive quizzes in an accredited curriculum to earn your verifiable credential.
                  </p>
                  <Button asChild className="bg-unesco-blue hover:bg-unesco-blue-hover text-white">
                    <Link to="/courses">Browse Curricula</Link>
                  </Button>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <CertificateViewer 
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        certificate={selectedCertificate}
        userName={user?.name || ''}
      />
    </div>
  );
};

export default ProfilePage;
