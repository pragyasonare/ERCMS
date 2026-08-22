import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquareWarning, PlusCircle, ListFilter, CheckSquare, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const GrievanceDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isHR = user?.role === 'HR' || user?.role === 'Admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Grievance Management</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Confidential reporting channel for workplace grievances, compensation issues, and harassment.
          </p>
        </div>

        <button
          onClick={() => navigate('/grievances/raise')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-pink-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Raise Grievance</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          onClick={() => navigate('/grievances/raise')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-pink-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-pink-500/10 text-pink-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <PlusCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">Raise Grievance</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Submit a formal workplace grievance with category selection and optional supporting evidence.
          </p>
          <span className="text-xs font-semibold text-pink-400 group-hover:underline">Submit report &rarr;</span>
        </div>

        <div
          onClick={() => navigate('/grievances/my')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <ListFilter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">My Grievances</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Track status, review HR remarks, and follow progress of all grievances submitted by your account.
          </p>
          <span className="text-xs font-semibold text-indigo-400 group-hover:underline">View my records &rarr;</span>
        </div>

        <div
          onClick={() => navigate(isHR ? '/grievances/review' : '/access-denied')}
          className={`p-6 rounded-2xl bg-slate-900 border transition-all hover:-translate-y-1 group ${
            isHR ? 'border-slate-800 hover:border-pink-500/40 cursor-pointer' : 'border-slate-800/50 opacity-75'
          }`}
        >
          <div className="p-3 rounded-xl bg-pink-500/10 text-pink-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-white">HR Review</h3>
            {!isHR && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                HR Only
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Triage submitted grievances, investigate employee complaints, add HR remarks, and resolve or reject cases.
          </p>
          <span className="text-xs font-semibold text-pink-400 group-hover:underline">
            {isHR ? 'Open review queue &rarr;' : 'Restricted to HR / Admin'}
          </span>
        </div>
      </div>
    </div>
  );
};
