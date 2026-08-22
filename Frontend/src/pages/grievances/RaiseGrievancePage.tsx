import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquareWarning, Send, ArrowLeft } from 'lucide-react';
import { grievanceService } from '../../services/grievanceService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { GRIEVANCE_CATEGORIES } from '../../utils/constants';
import { FileUploader } from '../../components/FileUploader';

export const RaiseGrievancePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(GRIEVANCE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [supportingDocument, setSupportingDocument] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim() || !category) {
      toastError('Please fill in all mandatory fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await grievanceService.create({
        subject: subject.trim(),
        category,
        description: description.trim(),
        supportingDocument,
      });

      success('Your grievance has been formally submitted for HR triage.', 'Grievance Registered');
      navigate('/grievances/my');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit grievance. Please try again.';
      toastError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Grievances</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
            <MessageSquareWarning className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Raise Workplace Grievance</h1>
            <p className="text-xs text-slate-400">
              Submit confidential complaint directly to Human Resources. Default status will be set to{' '}
              <span className="text-amber-400 font-semibold">Pending</span>.
            </p>
          </div>
        </div>

        {/* Submitter Info Card */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 mb-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <span className="text-slate-500 block">Logged-in Employee:</span>
            <span className="font-bold text-slate-200">{user?.fullName} ({user?.userId})</span>
          </div>
          <div>
            <span className="text-slate-500 block">Department:</span>
            <span className="font-semibold text-slate-300">{user?.department}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Official Email:</span>
            <span className="font-semibold text-slate-300">{user?.email}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Grievance Category <span className="text-rose-400">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 transition-all"
            >
              {GRIEVANCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Subject / Summary <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Unjustified overtime schedule without compensatory rest allowance"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Detailed Description <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please provide full details, dates, individuals involved, and specific impact..."
              className="w-full px-4 py-3 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 transition-all"
            />
          </div>

          <div>
            <FileUploader
              value={supportingDocument}
              onChange={setSupportingDocument}
              label="Supporting Documentation (Optional)"
              helperText="Attach relevant emails, timesheets, or evidence (PDF, PNG, JPG)"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-pink-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Grievance'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
