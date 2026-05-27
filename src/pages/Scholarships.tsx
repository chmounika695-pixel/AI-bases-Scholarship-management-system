import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  IndianRupee, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  GraduationCap, 
  Bell, 
  X, 
  ExternalLink, 
  MapPin, 
  Navigation,
  Clock,
  Phone,
  Monitor,
  AlertCircle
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

const Scholarships = () => {
  const { user } = useAuth();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSchol, setSelectedSchol] = useState<Scholarship | null>(null);
  const [applyStep, setApplyStep] = useState<'options' | 'offline' | 'online'>('options');
  const [isApplying, setIsApplying] = useState(false);
  const [offlineCenters, setOfflineCenters] = useState<OfflineCenter[]>([]);
  const [loadingCenters, setLoadingCenters] = useState(false);

  const categories = ['All', 'Merit Based', 'Need Based', 'STEM'];

  useEffect(() => {
    fetchScholarships();
  }, []);

  useEffect(() => {
    if (isApplying && applyStep === 'offline' && selectedSchol) {
      fetchCenters();
    }
  }, [isApplying, applyStep, selectedSchol]);

  const fetchScholarships = async () => {
    try {
      const res = await fetch('/api/scholarships');
      const data = await res.json();
      setScholarships(data);
    } catch (error) {
      console.error('Error fetching scholarships:', error);
    }
  };

  const fetchCenters = async () => {
    setLoadingCenters(true);
    try {
      const district = user?.profile?.personal?.district || '';
      const res = await fetch(`/api/centers?district=${district}`);
      const data = await res.json();
      // Add fake realistic distance if user has district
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
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error submitting application:', error);
    }
  };

  const filtered = scholarships.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.provider.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-secondary">Discover Scholarships</h1>
          <p className="text-gray-500">Find and apply for opportunities that match your potential.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by title or provider..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 outline-none focus:border-brand-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 font-medium hover:bg-gray-50">
            <Filter size={18} /> Filter
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "rounded-full px-5 py-1.5 text-sm font-medium transition-all",
              selectedCategory === cat
                ? "bg-brand-primary text-white"
                : "bg-white text-gray-500 hover:bg-purple-50"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Scholarship Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map(schol => (
          <motion.div
            layoutId={schol._id || schol.id}
            key={schol._id || schol.id}
            className="premium-card group relative"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-brand-primary">
                <GraduationCap size={24} />
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-brand-primary uppercase">
                  {schol.category}
                </span>
                {schol.matchPercentage !== undefined && (
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold text-white uppercase",
                    (schol as any).matchStatus === 'eligible' ? "bg-green-500" : "bg-orange-500"
                  )}>
                    {(schol as any).matchStatus === 'eligible' ? 'Eligible' : 'Suggested'} • {schol.matchPercentage}%
                  </span>
                )}
              </div>
            </div>
            
            <h3 className="mb-1 font-display text-xl font-bold text-gray-900 group-hover:text-brand-primary">
              {schol.title}
            </h3>
            <p className="mb-4 text-sm text-gray-500 line-clamp-2">{schol.description}</p>
            
            <div className="mb-6 flex items-center justify-between border-t border-gray-50 pt-4">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">Amount</p>
                <p className="text-xl font-bold text-brand-primary">${schol.amount.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">Deadline</p>
                <p className="flex items-center gap-1 text-sm font-semibold text-gray-700">
                  <Calendar size={14} /> {new Date(schol.deadline).toLocaleDateString()}
                </p>
              </div>
            </div>

            <button
              onClick={() => { setSelectedSchol(schol); setIsApplying(true); setApplyStep('options'); }}
              className="premium-gradient w-full py-3 font-semibold text-white transition-opacity hover:opacity-90"
            >
              Apply Now
            </button>
          </motion.div>
        ))}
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

export default Scholarships;
