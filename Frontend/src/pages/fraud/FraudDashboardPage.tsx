import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, PlusCircle, ListFilter, CheckSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const FraudDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCompliance = user?.role === 'Compliance Officer' || user?.role === 'Admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Fraud & Ethics Management</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Secure whistleblower reporting for suspected financial fraud, bribery, asset misappropriation, and ethical misconduct.
          </p>
        </div>

        <button
          onClick={() => navigate('/fraud/raise')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Fraud</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          onClick={() => navigate('/fraud/raise')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <PlusCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">Raise Fraud Case</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Confidential reporting of unethical activities, embezzlement, or bribery with encrypted evidence upload.
          </p>
          <span className="text-xs font-semibold text-blue-400 group-hover:underline">Submit report &rarr;</span>
        </div>

        <div
          onClick={() => navigate('/fraud/my')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <ListFilter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">My Fraud Reports</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Track status, investigation stages, and outcomes of fraud cases submitted by your profile.
          </p>
          <span className="text-xs font-semibold text-indigo-400 group-hover:underline">View my submissions &rarr;</span>
        </div>

        <div
          onClick={() => navigate(isCompliance ? '/fraud/review' : '/access-denied')}
          className={`p-6 rounded-2xl bg-slate-900 border transition-all hover:-translate-y-1 group ${
            isCompliance ? 'border-slate-800 hover:border-blue-500/40 cursor-pointer' : 'border-slate-800/50 opacity-75'
          }`}
        >
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-white">Fraud Review</h3>
            {!isCompliance && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Compliance Officer
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Formal compliance adjudication queue to inspect evidence, record forensic findings, and log corrective action.
          </p>
          <span className="text-xs font-semibold text-blue-400 group-hover:underline">
            {isCompliance ? 'Open compliance queue &rarr;' : 'Restricted to Compliance Officer / Admin'}
          </span>
        </div>
      </div>
    </div>
  );
};
