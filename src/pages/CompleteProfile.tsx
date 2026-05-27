import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  BookOpen, 
  ShieldCheck, 
  FileText, 
  ChevronRight, 
  ChevronLeft,
  Save,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const steps = [
  { id: 'personal', title: 'Personal', icon: User },
  { id: 'academic', title: 'Academic', icon: BookOpen },
  { id: 'eligibility', title: 'Eligibility', icon: ShieldCheck },
  { id: 'documents', title: 'Documents', icon: FileText },
];

const CompleteProfile = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    personal: {
      phone: '',
      state: '',
      district: '',
      gender: 'Male',
    },
    academic: {
      course: 'B.Tech',
      branch: '',
      collegeName: '',
      year: '1st Year',
      cgpa: '',
      marks10th: '',
      marks12th: '',
    },
    eligibility: {
      caste: 'General',
      annualIncome: '',
      isMinority: false,
      hasDisability: false,
      isHosteller: false,
    },
    documents: {
      incomeCert: '',
      casteCert: '',
      marksCard: '',
      aadhaar: '',
    }
  });

  const handleInputChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value
      }
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        await refreshProfile();
        navigate('/');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to save profile');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = () => {
    const data = formData[steps[currentStep].id as keyof typeof formData] as any;
    // Basic validation: check if required fields are filled
    if (currentStep === 0) return data.phone && data.state && data.district;
    if (currentStep === 1) return data.branch && data.collegeName && data.cgpa;
    if (currentStep === 2) return data.annualIncome;
    return true;
  };

  return (
    <div className="mx-auto max-w-4xl pt-8 pb-20 px-4">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-bold text-brand-secondary">Complete Your Profile</h1>
        <p className="mt-2 text-gray-500">Provide your details to unlock personalized scholarship recommendations</p>
      </div>

      {/* Stepper */}
      <div className="mb-12 flex items-center justify-between px-4 sm:px-10">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center gap-2">
              <div 
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300",
                  index <= currentStep ? "premium-gradient text-white shadow-lg shadow-purple-100" : "bg-gray-100 text-gray-400"
                )}
              >
                {index < currentStep ? <CheckCircle2 size={24} /> : <step.icon size={24} />}
              </div>
              <span className={cn("text-xs font-semibold uppercase tracking-wider", index <= currentStep ? "text-brand-primary" : "text-gray-400")}>
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={cn("h-0.5 flex-1 mx-2", index < currentStep ? "bg-brand-primary" : "bg-gray-100")} />
            )}
          </React.Fragment>
        ))}
      </div>

      <motion.div 
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="premium-card p-8 sm:p-10"
      >
        <AnimatePresence mode="wait">
          {currentStep === 0 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Phone Number</label>
                <input 
                  type="tel" 
                  value={formData.personal.phone}
                  onChange={(e) => handleInputChange('personal', 'phone', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary focus:ring-2 focus:ring-purple-100"
                  placeholder="+91 0000000000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Gender</label>
                <select 
                   value={formData.personal.gender}
                   onChange={(e) => handleInputChange('personal', 'gender', e.target.value)}
                   className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">State</label>
                <input 
                  type="text" 
                  value={formData.personal.state}
                  onChange={(e) => handleInputChange('personal', 'state', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="e.g. Karnataka"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">District</label>
                <input 
                  type="text" 
                  value={formData.personal.district}
                  onChange={(e) => handleInputChange('personal', 'district', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="e.g. Bangalore"
                />
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Course</label>
                <select 
                   value={formData.academic.course}
                   onChange={(e) => handleInputChange('academic', 'course', e.target.value)}
                   className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                >
                  <option>B.Tech</option>
                  <option>B.E</option>
                  <option>MCA</option>
                  <option>BSc</option>
                  <option>MTech</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Branch / Specialization</label>
                <input 
                  type="text" 
                  value={formData.academic.branch}
                  onChange={(e) => handleInputChange('academic', 'branch', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="e.g. Computer Science"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-gray-700">College Name</label>
                <input 
                  type="text" 
                  value={formData.academic.collegeName}
                  onChange={(e) => handleInputChange('academic', 'collegeName', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="Full name of your institution"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Current CGPA</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.academic.cgpa}
                  onChange={(e) => handleInputChange('academic', 'cgpa', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Current Year</label>
                <select 
                   value={formData.academic.year}
                   onChange={(e) => handleInputChange('academic', 'year', e.target.value)}
                   className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">10th Marks (%)</label>
                <input 
                  type="number" 
                  value={formData.academic.marks10th}
                  onChange={(e) => handleInputChange('academic', 'marks10th', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="00"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">12th Marks (%)</label>
                <input 
                  type="number" 
                  value={formData.academic.marks12th}
                  onChange={(e) => handleInputChange('academic', 'marks12th', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="00"
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Caste / Category</label>
                <select 
                   value={formData.eligibility.caste}
                   onChange={(e) => handleInputChange('eligibility', 'caste', e.target.value)}
                   className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                >
                  <option>General</option>
                  <option>OBC</option>
                  <option>SC</option>
                  <option>ST</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Annual Family Income (₹)</label>
                <input 
                  type="number" 
                  value={formData.eligibility.annualIncome}
                  onChange={(e) => handleInputChange('eligibility', 'annualIncome', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-brand-primary"
                  placeholder="e.g. 500000"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { label: 'Minority Student', field: 'isMinority' },
                  { label: 'Physically Disabled', field: 'hasDisability' },
                  { label: 'Hosteller', field: 'isHosteller' },
                ].map((item) => (
                  <div key={item.field} className="flex items-center gap-3 rounded-xl border border-gray-100 p-4 transition-colors hover:bg-gray-50">
                    <input 
                      type="checkbox"
                      checked={(formData.eligibility as any)[item.field]}
                      onChange={(e) => handleInputChange('eligibility', item.field, e.target.checked)}
                      className="h-5 w-5 rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
                    />
                    <label className="text-sm font-medium text-gray-700">{item.label}</label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <p className="text-sm text-gray-500 mb-4">Please upload or provide links to your documents for verification.</p>
              {[
                { label: 'Income Certificate', field: 'incomeCert' },
                { label: 'Caste Certificate', field: 'casteCert' },
                { label: 'Marks Card (Latest)', field: 'marksCard' },
                { label: 'Aadhaar Card', field: 'aadhaar' },
              ].map((doc) => (
                <div key={doc.field} className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">{doc.label}</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      value={(formData.documents as any)[doc.field]}
                      onChange={(e) => handleInputChange('documents', doc.field, e.target.value)}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-brand-primary"
                      placeholder="URL or file name"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

        <div className="mt-10 flex items-center justify-between border-t border-gray-50 pt-8">
          <button
            onClick={() => setCurrentStep(prev => prev - 1)}
            disabled={currentStep === 0 || loading}
            className="flex items-center gap-2 rounded-xl border border-gray-200 px-6 py-2.5 font-semibold text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-30"
          >
            <ChevronLeft size={18} /> Back
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!isStepValid()}
              className="flex items-center gap-2 rounded-xl bg-brand-primary px-8 py-2.5 font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
            >
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="premium-gradient flex items-center gap-2 rounded-xl px-10 py-3 font-semibold text-white shadow-lg transition-transform active:scale-95 disabled:opacity-70"
            >
              {loading ? 'Saving...' : <><Save size={20} /> Complete Profile</>}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default CompleteProfile;
