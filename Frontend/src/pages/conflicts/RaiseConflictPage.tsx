import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, Send, ArrowLeft } from 'lucide-react';
import { conflictService } from '../../services/conflictService';
import { useToast } from '../../context/ToastContext';
import { CONFLICT_TYPES } from '../../utils/constants';
import { FileUploader } from '../../components/FileUploader';

export const RaiseConflictPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [subject, setSubject] = useState('');
  const [conflictType, setConflictType] = useState(CONFLICT_TYPES[0]);
  const [description, setDescription] = useState('');
  const [supportingDocument, setSupportingDocument] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim() || !conflictType) {
      toastError('Please fill in all mandatory disclosure fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await conflictService.create({
        subject: subject.trim(),
        conflictType,
        description: description.trim(),
        supportingDocument,
      });

      success('Conflict of interest declaration submitted for compliance review.', 'Declaration Lodged');
      navigate('/conflicts/my');
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to submit conflict declaration.');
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
        <span>Back to Conflict Disclosures</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Declare Potential Conflict of Interest</h1>
            <p className="text-xs text-slate-400">
              Disclose financial interests, family relations with vendors, outside board positions, or gifts.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Conflict Category <span className="text-rose-400">*</span>
            </label>
            <select
              value={conflictType}
              onChange={(e) => setConflictType(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
            >
              {CONFLICT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Declaration Subject <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Immediate relative holds equity in tender bidder 'Apex Solutions'"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Full Disclosure Details <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Specify the exact nature of relationship, financial share value, company names, or outside employment terms..."
              className="w-full px-4 py-3 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
            />
          </div>

          <div>
            <FileUploader
              value={supportingDocument}
              onChange={setSupportingDocument}
              label="Supporting Disclosure Documents (Optional)"
              helperText="Attach shareholding statements, invitation letters, or relationship disclosures (PDF, PNG)"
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
              className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Declaration'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
