import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Send, ArrowLeft } from 'lucide-react';
import { fraudService } from '../../services/fraudService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { FRAUD_TYPES } from '../../utils/constants';
import { FileUploader } from '../../components/FileUploader';

export const RaiseFraudPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [subject, setSubject] = useState('');
  const [fraudType, setFraudType] = useState(FRAUD_TYPES[0]);
  const [description, setDescription] = useState('');
  const [evidence, setEvidence] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim() || !fraudType) {
      toastError('Please fill in all mandatory fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await fraudService.create({
        subject: subject.trim(),
        fraudType,
        description: description.trim(),
        evidence,
      });

      success('Fraud report has been registered for Compliance investigation.', 'Report Lodged');
      navigate('/fraud/my');
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to submit fraud report.');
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
        <span>Back to Fraud Module</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Raise Fraud or Ethics Case</h1>
            <p className="text-xs text-slate-400">
              Directly routed to the Chief Compliance Officer. Protected under organizational whistleblower policy.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Fraud / Misconduct Type <span className="text-rose-400">*</span>
            </label>
            <select
              value={fraudType}
              onChange={(e) => setFraudType(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            >
              {FRAUD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Subject / Incident Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Unauthorized vendor kickback scheme involving software licensing"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Detailed Case Description & Suspected Parties <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the sequence of events, accounts, cost centers, transaction dates, and suspected individuals..."
              className="w-full px-4 py-3 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <FileUploader
              value={evidence}
              onChange={setEvidence}
              label="Forensic Evidence / Audit Logs (Optional)"
              helperText="Upload invoices, spreadsheets, emails, or bank slips (PDF, PNG, ZIP)"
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
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Filing Report...' : 'Lodge Fraud Report'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
