import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, PlusCircle, ListFilter, CheckSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const IncidentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSafety = user?.role === 'Safety Officer' || user?.role === 'Admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Flame className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Workplace Incident Management</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Rapid reporting and triage of workplace safety hazards, physical injuries, equipment failures, and security breaches.
          </p>
        </div>

        <button
          onClick={() => navigate('/incidents/raise')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Incident</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          onClick={() => navigate('/incidents/raise')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <PlusCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">Raise Incident Report</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Report hazards, equipment malfunctions, injuries, and security incidents with severity tagging.
          </p>
          <span className="text-xs font-semibold text-amber-400 group-hover:underline">Submit incident &rarr;</span>
        </div>

        <div
          onClick={() => navigate('/incidents/my')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <ListFilter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">My Incidents</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Track safety investigations, corrective actions, and closure states of your reported incidents.
          </p>
          <span className="text-xs font-semibold text-indigo-400 group-hover:underline">View my reports &rarr;</span>
        </div>

        <div
          onClick={() => navigate(isSafety ? '/incidents/review' : '/access-denied')}
          className={`p-6 rounded-2xl bg-slate-900 border transition-all hover:-translate-y-1 group ${
            isSafety ? 'border-slate-800 hover:border-amber-500/40 cursor-pointer' : 'border-slate-800/50 opacity-75'
          }`}
        >
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-white">Safety Officer Review</h3>
            {!isSafety && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Safety Officer
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Investigate reported hazards, evaluate severities, record safety measures taken, and resolve cases.
          </p>
          <span className="text-xs font-semibold text-amber-400 group-hover:underline">
            {isSafety ? 'Open safety queue &rarr;' : 'Restricted to Safety Officer / Admin'}
          </span>
        </div>
      </div>
    </div>
  );
};
