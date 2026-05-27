import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Bell, 
  Clock, 
  FileText, 
  Check, 
  Trash2, 
  Calendar,
  AlertCircle,
  Megaphone,
  CheckCircle2,
  Inbox,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

interface NotificationItem {
  id: string;
  type: 'reminder' | 'deadline' | 'alert' | 'update';
  title: string;
  description: string;
  timeLabel: string;
  isRead: boolean;
  link?: string;
  category: string;
}

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'reminder' | 'deadline' | 'alert' | 'update'>('all');
  const [loading, setLoading] = useState(true);

  // Load backend and pre-seeded notifications
  useEffect(() => {
    const fetchAndBuildNotifications = async () => {
      setLoading(true);
      try {
        // Fetch actual user applications and reminders
        const [appRes, reminderRes] = await Promise.all([
          fetch('/api/applications').then(r => r.ok ? r.json() : []),
          fetch('/api/reminders').then(r => r.ok ? r.json() : [])
        ]);

        const builtNotifications: NotificationItem[] = [];

        // Preseed static beautiful examples matching User Requests
        builtNotifications.push({
          id: 'static-1',
          type: 'alert',
          title: 'New Scholarship Added',
          description: 'AICTE Pragati Scholarship for Girls is now accepting applications.',
          timeLabel: '2 hours ago',
          isRead: false,
          link: '/scholarships',
          category: 'New scholarship alerts'
        });

        builtNotifications.push({
          id: 'static-2',
          type: 'reminder',
          title: 'Upcoming Deadline Reminder',
          description: 'Vidyasiri Scholarship application deadline is in 3 days.',
          timeLabel: 'Today, 9:00 AM',
          isRead: false,
          link: '/scholarships',
          category: 'Scholarship reminders'
        });

        // Built from dynamic applications
        if (Array.isArray(appRes) && appRes.length > 0) {
          appRes.forEach((app: any, idx: number) => {
            const scholTitle = app.scholarshipId?.title || 'Scholarship';
            const statusLabel = app.status === 'approved' ? 'approved' : 
                                app.status === 'under_review' ? 'under review' : 
                                app.status === 'rejected' ? 'rejected' : 'submitted';

            builtNotifications.push({
              id: `app-${app._id || idx}`,
              type: 'update',
              title: 'Application Update',
              description: `Your application for ${scholTitle} has been successfully ${statusLabel}.`,
              timeLabel: 'Yesterday',
              isRead: false,
              link: '/applications',
              category: 'Application status updates'
            });
          });
        } else {
          // If no applications, preseed default beautiful one as requested
          builtNotifications.push({
            id: 'static-3',
            type: 'update',
            title: 'Application Update',
            description: 'Reliance Scholarship application submitted successfully.',
            timeLabel: 'Yesterday',
            isRead: true,
            link: '/applications',
            category: 'Application status updates'
          });
        }

        // Built from dynamic reminders
        if (Array.isArray(reminderRes) && reminderRes.length > 0) {
          reminderRes.forEach((rem: any, idx: number) => {
            const remDate = new Date(rem.date).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short'
            });
            builtNotifications.push({
              id: `rem-${rem._id || idx}`,
              type: 'deadline',
              title: 'Custom Deadline Reminder',
              description: `Reminder to finish application for "${rem.scholName}". Target date: ${remDate}.`,
              timeLabel: 'Recently',
              isRead: false,
              link: '/deadlines',
              category: 'Upcoming deadlines'
            });
          });
        } else {
          // Default deadline reminders
          builtNotifications.push({
            id: 'static-4',
            type: 'deadline',
            title: 'Upcoming Deadline',
            description: 'Reliance Foundation Undergraduate Scholarships deadline is approaching soon.',
            timeLabel: '3 days ago',
            isRead: true,
            link: '/deadlines',
            category: 'Upcoming deadlines'
          });
        }

        // Add matching scholarship alert based on profile or default
        builtNotifications.push({
          id: 'static-5',
          type: 'alert',
          title: 'Personalized Matching Scholarship',
          description: 'Based on your educational profile, 3 new high-eligibility awards were found.',
          timeLabel: '4 days ago',
          isRead: true,
          link: '/scholarships',
          category: 'New scholarship alerts'
        });

        // Load read/unread state from localStorage if available to preserve read markings
        const storedReads = localStorage.getItem('schol_read_notifications');
        if (storedReads) {
          const readIds = JSON.parse(storedReads);
          const withStoredReads = builtNotifications.map(n => ({
            ...n,
            isRead: readIds.includes(n.id) ? true : n.isRead
          }));
          setNotifications(withStoredReads);
        } else {
          setNotifications(builtNotifications);
        }

      } catch (err) {
        console.error("Error preparing notifications: ", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAndBuildNotifications();
  }, []);

  const handleMarkAsRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    setNotifications(updated);
    
    // Save to localStorage
    const readIds = updated.filter(n => n.isRead).map(n => n.id);
    localStorage.setItem('schol_read_notifications', JSON.stringify(readIds));
  };

  const handleMarkAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    
    const readIds = updated.map(n => n.id);
    localStorage.setItem('schol_read_notifications', JSON.stringify(readIds));
  };

  const handleDeleteNotification = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeFilter === 'all') return true;
    return n.type === activeFilter;
  });

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'reminder':
        return {
          icon: Bell,
          color: 'text-purple-600',
          bg: 'bg-purple-50 border-purple-100',
          tag: 'Reminder'
        };
      case 'deadline':
        return {
          icon: Clock,
          color: 'text-rose-600',
          bg: 'bg-rose-50 border-rose-100',
          tag: 'Deadline'
        };
      case 'alert':
        return {
          icon: Megaphone,
          color: 'text-blue-600',
          bg: 'bg-blue-50 border-blue-100',
          tag: 'Alert'
        };
      case 'update':
      default:
        return {
          icon: FileText,
          color: 'text-emerald-600',
          bg: 'bg-emerald-50 border-emerald-100',
          tag: 'Update'
        };
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="mx-auto max-w-4xl space-y-8" id="notifications-page-root">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between" id="notifications-header">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-3">
            Notifications
            {unreadCount > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-primary px-1.5 text-xs font-bold text-white">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Reminders, upcoming deadlines, new alerts and application status updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 self-start rounded-xl border border-purple-100 bg-white px-4 py-2.5 text-xs font-semibold text-brand-primary shadow-sm hover:bg-purple-50 transition-all"
            id="mark-all-read-btn"
          >
            <Check size={14} />
            Mark all as read
          </button>
        )}
      </div>

      {/* Tabs / Filters */}
      <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-4" id="notifications-tabs">
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'reminder', label: 'Scholarship Reminders' },
          { id: 'deadline', label: 'Upcoming Deadlines' },
          { id: 'alert', label: 'Scholarship Alerts' },
          { id: 'update', label: 'Application Updates' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id as any)}
            className={cn(
              "rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition-all",
              activeFilter === tab.id
                ? "bg-brand-primary text-white shadow-md shadow-purple-100"
                : "bg-white text-gray-500 border border-gray-100 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dashed border-purple-100 bg-white" id="notifications-loading">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
            <p className="mt-3 text-sm font-medium text-gray-500">Preparing notification alerts...</p>
          </div>
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-purple-100 bg-white p-12 text-center" id="notifications-empty">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-400 mb-4">
            <Inbox size={28} />
          </div>
          <h3 className="font-display text-lg font-bold text-gray-900">All caught up!</h3>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            No notification alerts match your selected category filter right now.
          </p>
        </div>
      ) : (
        <div className="space-y-4" id="notifications-list-container">
          <AnimatePresence mode="popLayout">
            {filteredNotifications.map((notif, index) => {
              const info = getIcon(notif.type);
              const IconComp = info.icon;

              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
                  className={cn(
                    "group relative flex flex-col gap-4 rounded-2xl border p-5 shadow-sm transition-all sm:flex-row sm:items-center sm:justify-between cursor-pointer",
                    notif.isRead 
                      ? "bg-white border-gray-100 opacity-75 hover:opacity-100" 
                      : "bg-[#FCFBFE] border-purple-100 hover:border-purple-200 hover:shadow-md"
                  )}
                  id={`notification-card-${notif.id}`}
                >
                  {/* Unread Indicator Bar */}
                  {!notif.isRead && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-brand-primary" />
                  )}

                  {/* Icon & Details */}
                  <div className="flex flex-1 items-start gap-4">
                    <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border", info.bg)}>
                      <IconComp className={info.color} size={22} />
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <span className={cn("inline-flex items-center rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider", 
                          notif.type === 'reminder' && "bg-purple-50 text-purple-700",
                          notif.type === 'deadline' && "bg-rose-50 text-rose-700",
                          notif.type === 'alert' && "bg-blue-50 text-blue-700",
                          notif.type === 'update' && "bg-emerald-50 text-emerald-700",
                        )}>
                          {notif.category}
                        </span>
                        <span className="text-xs font-mono text-gray-400">
                          {notif.timeLabel}
                        </span>
                      </div>
                      
                      <h3 className={cn("text-base font-bold text-gray-900 leading-snug", !notif.isRead && "text-brand-secondary")}>
                        {notif.title}
                      </h3>
                      <p className="text-sm font-medium leading-relaxed text-gray-500 max-w-2xl">
                        {notif.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex items-center gap-3 self-end sm:self-center border-t border-gray-50 pt-3 sm:border-0 sm:pt-0" id={`notif-actions-${notif.id}`}>
                    {notif.link && (
                      <Link
                        to={notif.link}
                        className="inline-flex items-center gap-1 rounded-xl bg-purple-50 px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary hover:text-white transition-all"
                      >
                        Details
                        <ArrowRight size={13} />
                      </Link>
                    )}

                    <button
                      onClick={(e) => handleDeleteNotification(notif.id, e)}
                      className="rounded-xl p-2 text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition-colors"
                      title="Delete alert"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Useful tip section */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-50/60 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4" id="notifications-pwa-tip">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-purple-600 shadow-sm border border-purple-100">
            <Sparkles size={20} className="animate-pulse" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm">Real-time Scholarship Tracking tips</h4>
            <p className="text-xs font-medium text-gray-500 leading-relaxed max-w-xl mt-0.5">
              Make sure to complete your profile and update secondary education details. Highly matching awards generate high-priority triggers instantly!
            </p>
          </div>
        </div>
        <Link 
          to="/complete-profile"
          className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-brand-primary border border-purple-100 hover:bg-purple-50 transition-all self-start md:self-center shrink-0"
        >
          Check Profile Settings
        </Link>
      </div>
    </div>
  );
}
