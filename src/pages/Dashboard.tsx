import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Sparkles, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  Bookmark,
  GraduationCap,
  X,
  XCircle,
  MapPin,
  Phone,
  Monitor,
  ExternalLink,
  Navigation
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Scholarship {
  id: string;
  _id?: string;
  title: string;
  description: string;
  provider: string;
  amount: number;
  deadline: string;
  category: string;
  applyLink: string;
  matchPercentage?: number;
  hasOfflineCenter?: boolean;
  matchStatus?: 'eligible' | 'suggested' | 'none';
}

interface OfflineCenter {
  id: number;
  name: string;
  address: string;
  district: string;
  phone: string;
  hours: string;
  type: string;
  distance?: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    eligible: 0,
    suggested: 0,
    applied: 0,
    inProgress: 0,
    approved: 0,
    rejected: 0,
    deadlines: 0
  });

  const [sections, setSections] = useState<{
    recommended: any[];
    eligible: any[];
    suggested: any[];
    deadlines: any[];
  }>({
    recommended: [],
    eligible: [],
    suggested: [],
    deadlines: []
  });

  const [selectedSchol, setSelectedSchol] = useState<Scholarship | null>(null);
  const [applyStep, setApplyStep] = useState<'options' | 'offline' | 'online'>('options');
  const [isApplying, setIsApplying] = useState(false);
  const [offlineCenters, setOfflineCenters] = useState<OfflineCenter[]>([]);
  const [loadingCenters, setLoadingCenters] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [scholRes, statsRes] = await Promise.all([
          fetch('/api/scholarships'),
          fetch('/api/dashboard/stats')
        ]);
        
        const schols = await scholRes.json();
        const statsData = await statsRes.json();

        const eligible = schols.filter((s: any) => s.matchStatus === 'eligible');
        const suggested = schols.filter((s: any) => s.matchStatus === 'suggested');

        setStats({
          eligible: statsData.eligibleCount,
          suggested: statsData.suggestedCount,
          applied: statsData.appliedCount,
          inProgress: statsData.inProgressCount,
          approved: statsData.approvedCount,
          rejected: statsData.rejectedCount,
          deadlines: statsData.deadlineCount
        });

        setSections({
          recommended: schols.slice(0, 3),
          eligible: eligible.slice(0, 4),
          suggested: suggested.slice(0, 4),
          deadlines: [...schols].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()).slice(0, 4)
        });

      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (isApplying && applyStep === 'offline' && selectedSchol) {
      fetchCenters();
    }
  }, [isApplying, applyStep, selectedSchol]);

  const fetchCenters = async () => {
    setLoadingCenters(true);
    try {
      const district = user?.profile?.personal?.district || '';
      const res = await fetch(`/api/centers?district=${district}`);
      const data = await res.json();
      const withDistance = data.map((c: any) => ({
        ...c,
        distance: district && c.district.toLowerCase().includes(district.toLowerCase()) 
          ? (Math.random() * 5 + 0.5).toFixed(1) + " km" 
          : (Math.random() * 20 + 5).toFixed(1) + " km"
      }));
      setOfflineCenters(withDistance);
    } catch (err) {
      console.error("Error fetching centers:", err);
    } finally {
      setLoadingCenters(false);
    }
  };

  const openInMaps = (address: string) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
  };

  const handleApply = async () => {
    if (!user || !selectedSchol) return;
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scholarshipId: selectedSchol._id || selectedSchol.id,
          status: 'in_progress',
          appliedAt: new Date().toISOString()
        }),
      });
      
      if (res.ok) {
        setIsApplying(false);
        alert('Application submitted successfully!');
        // Refresh stats count dynamically from MongoDB
        const statsRes = await fetch('/api/dashboard/stats');
        const statsData = await statsRes.json();
        setStats({
          eligible: statsData.eligibleCount,
          suggested: statsData.suggestedCount,
          applied: statsData.appliedCount,
          inProgress: statsData.inProgressCount,
          approved: statsData.approvedCount,
          rejected: statsData.rejectedCount,
          deadlines: statsData.deadlineCount
        });
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error submitting application:', error);
    }
  };

  const ScholarshipCard = ({ schol }: { schol: Scholarship }) => (
    <div 
      key={schol._id || schol.id} 
      onClick={() => { setSelectedSchol(schol); setApplyStep('options'); setIsApplying(true); }}
      className="premium-card flex items-center justify-between group cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99]"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-brand-primary">
          <GraduationCap size={24} />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 group-hover:text-brand-primary line-clamp-1">{schol.title}</h3>
          <div className="flex items-center gap-2">
             <p className="text-xs text-gray-500">{schol.provider}</p>
             {schol.matchPercentage !== undefined && (
               <span className={cn(
                 "rounded-full px-2 py-0.5 text-[9px] font-bold text-white",
                 schol.matchStatus === 'eligible' ? "bg-green-500" : "bg-orange-500"
               )}>
                 {schol.matchPercentage}% Match
               </span>
             )}
          </div>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="font-bold text-brand-primary text-sm">₹{schol.amount.toLocaleString()}</p>
        <p className="text-[10px] font-medium text-red-500 flex items-center gap-1 justify-end">
          <Clock size={10} /> {new Date(schol.deadline).toLocaleDateString()}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="premium-gradient relative overflow-hidden rounded-3xl p-10 text-white">
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-4 flex items-center gap-2 text-purple-200"
          >
            <Sparkles size={20} />
            <span className="text-sm font-medium uppercase tracking-wider">AI Powered Insights</span>
          </motion.div>
          <h1 className="font-display text-4xl font-bold leading-tight">
            Hello, {user?.fullName || 'Scholar'}! <br />
            {user?.profileCompleted ? (
              <>You have <span className="text-brand-accent underline decoration-brand-accent/30 underline-offset-8">{stats.eligible} eligible scholarships</span> today.</>
            ) : (
              <>Complete your profile to see <span className="text-brand-accent underline decoration-brand-accent/30 underline-offset-8">your scholarship matches</span>.</>
            )}
          </h1>
          <p className="mt-6 text-lg text-purple-100">
            {user?.profileCompleted 
              ? "Our improved AI matching system suggests high-probability matches based on your latest profile details."
              : "Let our AI matching system find the perfect opportunities based on your academic profile and interests."}
          </p>
          <button 
            onClick={() => window.location.href = user?.profileCompleted ? '/scholarships' : '/complete-profile'}
            className="mt-8 flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-primary transition-all hover:bg-purple-50"
          >
            {user?.profileCompleted ? 'View All Eligible' : 'Complete Profile'} <ChevronRight size={18} />
          </button>
        </div>
        
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute bottom-0 right-20 h-40 w-40 rounded-full bg-brand-accent/20 blur-2xl"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Applied', value: stats.applied, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
          { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'Approved', value: stats.approved, icon: GraduationCap, color: 'text-purple-500', bg: 'bg-purple-50' },
          { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="premium-card flex items-center gap-4"
          >
            <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", stat.bg, stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* RECOMMENDED Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-purple-100 pb-2">
            <h2 className="font-display text-2xl font-bold text-brand-secondary flex items-center gap-2">
               <TrendingUp className="text-brand-primary" /> Recommended for You
            </h2>
          </div>
          <div className="grid gap-4">
            {sections.recommended.map(s => <ScholarshipCard key={s._id} schol={s} />)}
          </div>
        </div>

        {/* ELIGIBLE Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-green-100 pb-2">
            <h2 className="font-display text-2xl font-bold text-gray-800 flex items-center gap-2">
               <CheckCircle2 className="text-green-500" /> Eligible Scholarships
            </h2>
            <button className="text-xs font-bold text-brand-primary uppercase tracking-wider" onClick={() => window.location.href='/scholarships'}>See All</button>
          </div>
          <div className="grid gap-4">
            {sections.eligible.map(s => <ScholarshipCard key={s._id} schol={s} />)}
            {sections.eligible.length === 0 && <p className="text-center py-8 text-gray-400">No eligible scholarships found.</p>}
          </div>
        </div>

        {/* SUGGESTED Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-purple-100 pb-2">
            <h2 className="font-display text-2xl font-bold text-gray-800 flex items-center gap-2">
               <Sparkles className="text-purple-500" /> Suggested for You
            </h2>
          </div>
          <div className="grid gap-4">
            {sections.suggested.map(s => <ScholarshipCard key={s._id} schol={s} />)}
            {sections.suggested.length === 0 && <p className="text-center py-8 text-gray-400">Complete your profile for suggestions.</p>}
          </div>
        </div>

        {/* DEADLINES Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-red-100 pb-2">
            <h2 className="font-display text-2xl font-bold text-gray-800 flex items-center gap-2">
               <Clock className="text-red-500" /> Upcoming Deadlines
            </h2>
          </div>
          <div className="grid gap-4">
            {sections.deadlines.map(s => <ScholarshipCard key={s._id} schol={s} />)}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <AnimatePresence>
        {isApplying && selectedSchol && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsApplying(false)}
              className="absolute inset-0 bg-brand-secondary/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white p-8 shadow-2xl"
            >
              <button 
                onClick={() => setIsApplying(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>

              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold text-brand-secondary">Apply for Scholarship</h2>
                <p className="text-gray-500">{selectedSchol.title}</p>
              </div>

              {applyStep === 'options' && (
                <div className="space-y-4">
                  <button
                    onClick={() => setApplyStep('online')}
                    className={cn(
                      "flex w-full items-center gap-4 rounded-2xl border-2 border-purple-50 p-6 text-left transition-all hover:border-brand-primary hover:bg-purple-50",
                      !selectedSchol.hasOfflineCenter && "col-span-2"
                    )}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                      <Monitor size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Apply Online</p>
                      <p className="text-sm text-gray-500">Redirect to provider's official website</p>
                    </div>
                  </button>

                  {selectedSchol.hasOfflineCenter && (
                    <button
                      onClick={() => setApplyStep('offline')}
                      className="flex w-full items-center gap-4 rounded-2xl border-2 border-purple-50 p-6 text-left transition-all hover:border-brand-primary hover:bg-purple-50"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
                        <MapPin size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">Apply Offline</p>
                        <p className="text-sm text-gray-500">Visit nearest help or data centers</p>
                      </div>
                    </button>
                  )}
                </div>
              )}

              {applyStep === 'online' && (
                <div className="space-y-6 text-center py-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <ExternalLink size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">External Redirection</h3>
                    <p className="mt-2 text-gray-500">You will be redirected to the provider's official portal:<br/> <span className="font-medium text-brand-primary break-all">{selectedSchol.applyLink}</span></p>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setApplyStep('options')} className="flex-1 rounded-xl bg-gray-100 py-3 font-semibold text-gray-600 transition-colors hover:bg-gray-200">Back</button>
                    <button 
                      onClick={() => {
                        if (!selectedSchol.applyLink || selectedSchol.applyLink === "" || selectedSchol.applyLink.includes("example.com")) {
                          alert("Official scholarship portal unavailable.");
                          return;
                        }
                        window.open(selectedSchol.applyLink, "_blank", "noopener,noreferrer");
                        handleApply();
                      }}
                      className="premium-gradient flex-1 rounded-xl py-3 text-center font-semibold text-white shadow-lg transition-transform active:scale-95"
                    >
                      Visit Website
                    </button>
                  </div>
                </div>
              )}

              {applyStep === 'offline' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                       <MapPin className="text-brand-primary" size={24} /> 
                       {user?.profile?.personal?.district ? `Centers near ${user.profile.personal.district}` : "Available Service Centers"}
                    </h3>
                  </div>
                  
                  {loadingCenters ? (
                    <div className="flex py-12 items-center justify-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-primary/20 border-t-brand-primary" />
                    </div>
                  ) : (
                    <div className="max-h-[350px] space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                      {offlineCenters.map(center => (
                        <div key={center.id} className="group relative rounded-2xl border border-gray-100 p-5 transition-all hover:border-brand-primary hover:shadow-lg hover:shadow-purple-50">
                          <div className="mb-3 flex items-start justify-between">
                            <div>
                              <h4 className="font-bold text-gray-900 group-hover:text-brand-primary">{center.name}</h4>
                              <p className="text-xs text-brand-primary font-semibold">{center.type}</p>
                            </div>
                            <span className="rounded-full bg-brand-primary/10 px-3 py-1 text-xs font-bold text-brand-primary">
                              📍 {center.distance} away
                            </span>
                          </div>
                          <div className="space-y-2 text-sm text-gray-500">
                            <p className="flex items-center gap-2 line-clamp-1"><MapPin size={14} /> {center.address}</p>
                            <div className="flex gap-6">
                              <p className="flex items-center gap-2"><Phone size={14} /> {center.phone}</p>
                              <p className="flex items-center gap-2"><Clock size={14} /> {center.hours}</p>
                            </div>
                          </div>
                          <div className="mt-4 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => openInMaps(center.address)}
                              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary py-2 text-sm font-semibold text-white transition-all hover:opacity-90"
                            >
                              <Navigation size={14} /> Get Directions
                            </button>
                            <a href={`tel:${center.phone}`} className="flex items-center justify-center rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-200">
                              <Phone size={14} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-center text-[10px] text-gray-400">Centers are listed based on your profile district. Please visit with all original documents for verification.</p>
                  <button onClick={() => setApplyStep('options')} className="w-full rounded-xl border border-gray-200 py-3 font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Back to Options</button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
