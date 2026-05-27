import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Bell, 
  Plus, 
  Trash2, 
  Calendar, 
  Clock,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const Deadlines = () => {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<any[]>([]);
  const [newReminder, setNewReminder] = useState({ scholName: '', date: '', message: '' });
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchReminders();
  }, [user]);

  const fetchReminders = async () => {
    try {
      const res = await fetch('/api/reminders');
      const data = await res.json();
      setReminders(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReminder),
      });
      if (res.ok) {
        fetchReminders();
        setNewReminder({ scholName: '', date: '', message: '' });
        setShowAdd(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
      setReminders(reminders.filter(r => r._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-secondary">Reminder System</h1>
          <p className="text-gray-500">Track and manage your scholarship deadlines.</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 font-semibold text-white shadow-lg shadow-purple-200 transition-all hover:scale-105 active:scale-95"
        >
          {showAdd ? <Clock size={20} /> : <Plus size={20} />} {showAdd ? 'View Reminders' : 'Set New Reminder'}
        </button>
      </div>

      {showAdd ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card max-w-lg"
        >
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Scholarship Name</label>
              <input
                type="text"
                required
                className="mt-1 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                value={newReminder.scholName}
                onChange={e => setNewReminder({ ...newReminder, scholName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reminder Date</label>
              <input
                type="date"
                required
                className="mt-1 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                value={newReminder.date}
                onChange={e => setNewReminder({ ...newReminder, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Note (Optional)</label>
              <textarea
                className="mt-1 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                rows={3}
                value={newReminder.message}
                onChange={e => setNewReminder({ ...newReminder, message: e.target.value })}
              />
            </div>
            <button type="submit" className="premium-gradient w-full py-3.5 font-bold text-white">Save Reminder</button>
          </form>
        </motion.div>
      ) : (
        <div className="grid gap-4">
          {reminders.length > 0 ? reminders.map((r, i) => {
            const isSoon = new Date(r.date).getTime() - new Date().getTime() < 86400000 * 3;
            return (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                key={r._id}
                className={cn(
                  "premium-card flex items-center justify-between border-l-4",
                  isSoon ? "border-l-red-500" : "border-l-brand-primary"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", isSoon ? "bg-red-50" : "bg-purple-50")}>
                    {isSoon ? <AlertTriangle className="text-red-500" /> : <Bell className="text-brand-primary" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{r.scholName}</h3>
                    <p className="flex items-center gap-1 text-sm text-gray-500">
                      <Calendar size={14} /> {new Date(r.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  {r.message && <span className="hidden text-sm italic text-gray-400 md:inline">"{r.message}"</span>}
                  <button 
                    onClick={() => handleDelete(r._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </motion.div>
            );
          }) : (
            <div className="p-16 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-3xl">
              <Calendar className="mx-auto mb-4 text-gray-200" size={48} />
              <p>No reminders set. Add one to stay on top of your deadlines!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Deadlines;
