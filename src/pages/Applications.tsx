import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Search, 
  ArrowRight,
  IndianRupee,
  Calendar,
  Building,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

interface Scholarship {
  _id?: string;
  id?: string;
  title: string;
  provider: string;
  amount: number;
  deadline: string;
  category: string;
}

interface Application {
  _id: string;
  scholarshipId: Scholarship | null;
  status: 'in_progress' | 'pending_verification' | 'pending' | 'under_review' | 'approved' | 'rejected';
  documents: string[];
  appliedAt: string;
  updatedAt: string;
}

export default function Applications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/applications');
      if (!res.ok) {
        throw new Error('Failed to fetch applications');
      }
      const data = await res.json();
      setApplications(data);
    } catch (err: any) {
      console.error('Error fetching applications:', err);
      setError(err.message || 'Something went wrong while fetching applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusDetails = (status: Application['status']) => {
    switch (status) {
      case 'approved':
        return {
          label: 'Approved',
          color: 'text-green-700 bg-green-50 border-green-200',
          icon: CheckCircle2,
          desc: 'Your application has been successful and funding is approved.'
        };
      case 'rejected':
        return {
          label: 'Rejected',
          color: 'text-red-700 bg-red-50 border-red-200',
          icon: XCircle,
          desc: 'Unfortunately, your application was not chosen for this cycle.'
        };
      case 'in_progress':
      case 'pending_verification':
      case 'under_review':
      case 'pending':
      default:
        return {
          label: 'In Progress',
          color: 'text-amber-700 bg-amber-50 border-amber-200',
          icon: Clock,
          desc: 'Your application is under verification.'
        };
    }
  };

  const stats = {
    total: applications.length,
    approved: applications.filter(a => a.status === 'approved').length,
    pending: applications.filter(a => a.status === 'in_progress' || a.status === 'pending_verification' || a.status === 'pending' || a.status === 'under_review').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  // Safe renderer for scholarship title & value
  const formatAmount = (amt: number | undefined) => {
    if (amt === undefined) return 'N/A';
    return `₹${amt.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-8" id="applications-page-root">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between" id="applications-header">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-gray-900">My Applications</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and check status of your submitted scholarship requests.
          </p>
        </div>
        <button
          onClick={fetchApplications}
          className="flex items-center gap-2 self-start rounded-xl border border-purple-100 bg-white px-4 py-2.5 text-xs font-semibold text-brand-primary shadow-sm hover:bg-purple-50 hover:text-brand-primary active:scale-95 transition-all"
          id="refresh-btn"
        >
          <RefreshCw size={14} className={cn("text-brand-primary", loading && "animate-spin")} />
          Reload Listing
        </button>
      </div>

      {loading && applications.length === 0 ? (
        <div className="flex h-[350px] items-center justify-center rounded-2xl border border-dashed border-purple-100 bg-white" id="applications-loading">
          <div className="text-center">
            <RefreshCw size={36} className="mx-auto mb-3 animate-spin text-purple-400" />
            <p className="text-sm font-medium text-gray-500">Fetching applications list...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex h-[350px] items-center justify-center rounded-2xl border border-dashed border-red-100 bg-white" id="applications-error">
          <div className="max-w-md text-center">
            <XCircle size={36} className="mx-auto mb-3 text-red-500" />
            <p className="text-base font-semibold text-gray-900">Unable to load applications</p>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <button
              onClick={fetchApplications}
              className="mt-4 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Stats Section */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3" id="applications-stats-container">
            {[
              { label: 'In Progress', value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Approved', value: stats.approved, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'text-red-400', bg: 'bg-red-50' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="rounded-2xl border border-purple-50 bg-white p-5 shadow-sm"
                id={`stat-card-${idx}`}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("p-2.5 rounded-xl", stat.bg)}>
                    <stat.icon className={stat.color} size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                    <p className="font-display text-2xl font-bold text-gray-900 mt-0.5">{stat.value}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* List Section */}
          {applications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-purple-100 bg-white"
              id="applications-empty-state"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-brand-primary mb-4">
                <FileText size={28} />
              </div>
              <h3 className="font-display text-lg font-bold text-gray-900">No Applications Yet</h3>
              <p className="mt-1 max-w-sm text-sm text-gray-500">
                You haven't applied for any scholarship yet.
              </p>
              <Link
                to="/scholarships"
                className="mt-5 flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-secondary hover:shadow-md transition-all active:scale-95"
              >
                Browse Scholarships
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-4" id="applications-list">
              <h2 className="text-lg font-bold text-gray-900">Application History</h2>
              <div className="grid gap-4 md:grid-cols-1" id="applications-cards-grid">
                {applications.map((app, index) => {
                  const schol = app.scholarshipId;
                  const statusInfo = getStatusDetails(app.status);
                  const StatusIcon = statusInfo.icon;
                  const formattedDate = new Date(app.appliedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  });

                  return (
                    <motion.div
                      key={app._id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="group relative rounded-2xl border border-purple-50 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-purple-100 flex flex-col gap-6 md:flex-row md:items-center md:justify-between"
                      id={`app-card-${app._id}`}
                    >
                      {/* Left Side: Info */}
                      <div className="flex-1 space-y-4">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-brand-primary">
                            {schol?.category || 'General'}
                          </span>
                          <h3 className="mt-2 text-lg font-bold text-gray-900 leading-snug group-hover:text-brand-primary transition-colors">
                            {schol?.title || 'Unknown Scholarship'}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1.5">
                            <Building size={15} className="text-gray-400" />
                            {schol?.provider || 'Government Portal'}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <IndianRupee size={15} className="text-purple-400" />
                            <span className="font-semibold text-gray-900">{formatAmount(schol?.amount)}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar size={15} className="text-gray-400" />
                            Applied: {formattedDate}
                          </span>
                        </div>
                      </div>

                      {/* Right Side: Status with beautiful info block */}
                      <div className="flex flex-col items-start gap-3 md:items-end md:min-w-[240px] border-t border-gray-50 pt-4 md:border-t-0 md:pt-0" id={`app-status-column-${app._id}`}>
                        <div className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold leading-none uppercase tracking-wide", statusInfo.color)}>
                          <StatusIcon size={13} />
                          {statusInfo.label}
                        </div>
                        <p className="text-xs text-gray-400 md:text-right leading-relaxed max-w-[220px]">
                          {statusInfo.desc}
                        </p>
                        
                        {app.documents && app.documents.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1 md:justify-end">
                            {app.documents.map((doc, docIdx) => (
                              <span key={docIdx} className="inline-block rounded-md bg-gray-50 border border-gray-100 px-2 py-0.5 text-[10px] font-mono text-gray-500">
                                doc_{docIdx + 1}.pdf
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
