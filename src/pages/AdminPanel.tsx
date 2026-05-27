import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Users, 
  Database, 
  CheckCircle, 
  XCircle,
  FileText,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState<'scholarships' | 'applications' | 'students'>('scholarships');
  const [scholarships, setScholarships] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [isAddingSchol, setIsAddingSchol] = useState(false);
  const [newSchol, setNewSchol] = useState({
    title: '',
    provider: '',
    amount: '',
    deadline: '',
    category: 'Merit Based',
    description: '',
    applyLink: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      if (activeTab === 'scholarships') {
        const res = await fetch('/api/scholarships');
        const data = await res.json();
        setScholarships(data);
      } else if (activeTab === 'applications') {
        const res = await fetch('/api/applications?all=true');
        const data = await res.json();
        setApplications(data);
      }
    } catch (err) {
      console.error("Fetch data error:", err);
    }
  };

  const handleAddSchol = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/scholarships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newSchol, amount: Number(newSchol.amount) }),
      });
      if (res.ok) {
        setIsAddingSchol(false);
        setNewSchol({ title: '', provider: '', amount: '', deadline: '', category: 'Merit Based', description: '', applyLink: '' });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSchol = async (id: string) => {
    if (confirm('Are you sure you want to delete this scholarship?')) {
      await fetch(`/api/scholarships/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const updateAppStatus = async (id: string, status: string) => {
    await fetch(`/api/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-secondary">Management Dashboard</h1>
          <p className="text-gray-500">Global control panel for scholarship ecosystem.</p>
        </div>
        
        <div className="flex rounded-2xl bg-white p-1.5 shadow-sm border border-purple-50">
          {[
            { id: 'scholarships', icon: Database, label: 'Scholarships' },
            { id: 'applications', icon: FileText, label: 'Applications' },
            { id: 'students', icon: Users, label: 'Students' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all",
                activeTab === tab.id ? "bg-brand-primary text-white" : "text-gray-500 hover:text-brand-primary"
              )}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'scholarships' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Manage Scholarships</h2>
            <button 
              onClick={() => setIsAddingSchol(true)}
              className="flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 font-bold text-white shadow-lg shadow-purple-100"
            >
              <Plus size={18} /> Create New
            </button>
          </div>

          <div className="grid gap-4">
             {scholarships.map(s => (
               <div key={s._id} className="premium-card flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-brand-primary">
                        <Database size={22} />
                     </div>
                     <div>
                        <h4 className="font-bold text-gray-900">{s.title}</h4>
                        <p className="text-sm text-gray-500">{s.provider} • ${s.amount.toLocaleString()}</p>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><Edit size={20} /></button>
                     <button onClick={() => handleDeleteSchol(s._id)} className="rounded-lg p-2 text-gray-400 hover:text-red-500 hover:bg-red-50"><Trash2 size={20} /></button>
                  </div>
               </div>
             ))}
          </div>
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="space-y-6">
           <h2 className="text-xl font-bold text-gray-900">Review Applications</h2>
           <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
             <table className="w-full text-left">
               <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                 <tr>
                   <th className="px-6 py-4">Student ID</th>
                   <th className="px-6 py-4">Scholarship</th>
                   <th className="px-6 py-4">Status</th>
                   <th className="px-6 py-4">Applied At</th>
                   <th className="px-6 py-4 text-right">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                 {applications.map(app => (
                   <tr key={app._id} className="hover:bg-purple-50/30 transition-colors">
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">{app.userId?.substring(app.userId.length - 8)}</td>
                     <td className="px-6 py-4 text-sm text-gray-600">{app.scholarshipId?.title || 'Unknown'}</td>
                     <td className="px-6 py-4">
                       <span className={cn(
                         "rounded-full px-3 py-1 text-xs font-bold uppercase",
                         (app.status === 'pending' || app.status === 'in_progress' || app.status === 'pending_verification' || app.status === 'under_review') ? "bg-amber-100 text-amber-700" :
                         app.status === 'approved' ? "bg-green-100 text-green-700" :
                         "bg-red-100 text-red-700"
                       )}>
                         {app.status === 'in_progress' ? 'In Progress' : app.status}
                       </span>
                     </td>
                     <td className="px-6 py-4 text-sm text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                     <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                           <button onClick={() => updateAppStatus(app._id, 'approved')} className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors"><CheckCircle size={18} /></button>
                           <button onClick={() => updateAppStatus(app._id, 'rejected')} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"><XCircle size={18} /></button>
                        </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      )}

      {/* Add Scholarship Modal */}
      <AnimatePresence>
        {isAddingSchol && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setIsAddingSchol(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
               <h2 className="mb-6 font-display text-2xl font-bold">New Scholarship Posting</h2>
               <form onSubmit={handleAddSchol} className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-sm font-bold">Scholarship Title</label>
                    <input required className="w-full rounded-xl border p-3 mt-1" value={newSchol.title} onChange={e => setNewSchol({...newSchol, title: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-bold">Provider</label>
                    <input required className="w-full rounded-xl border p-3 mt-1" value={newSchol.provider} onChange={e => setNewSchol({...newSchol, provider: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-bold">Amount ($)</label>
                    <input type="number" required className="w-full rounded-xl border p-3 mt-1" value={newSchol.amount} onChange={e => setNewSchol({...newSchol, amount: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-bold">Deadline</label>
                    <input type="date" required className="w-full rounded-xl border p-3 mt-1" value={newSchol.deadline} onChange={e => setNewSchol({...newSchol, deadline: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-bold">Category</label>
                    <select className="w-full rounded-xl border p-3 mt-1" value={newSchol.category} onChange={e => setNewSchol({...newSchol, category: e.target.value})}>
                      <option>Merit Based</option>
                      <option>Need Based</option>
                      <option>STEM</option>
                      <option>Sports</option>
                      <option>Art</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-bold text-gray-700">Official Official Apply Link</label>
                    <input type="url" required className="w-full rounded-xl border border-gray-200 p-3 mt-1 outline-none focus:border-brand-primary" value={newSchol.applyLink} onChange={e => setNewSchol({...newSchol, applyLink: e.target.value})} placeholder="https://..." />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-bold">Description</label>
                    <textarea rows={4} required className="w-full rounded-xl border p-3 mt-1" value={newSchol.description} onChange={e => setNewSchol({...newSchol, description: e.target.value})} />
                  </div>
                  <div className="col-span-2 flex gap-4 mt-4">
                    <button type="button" onClick={() => setIsAddingSchol(false)} className="flex-1 rounded-xl bg-gray-100 py-3 font-bold">Cancel</button>
                    <button type="submit" className="flex-1 premium-gradient rounded-xl py-3 font-bold text-white">Publish Opportunity</button>
                  </div>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPanel;
