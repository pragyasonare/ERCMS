import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, PlusCircle, ListFilter, CheckSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ConflictDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCompliance = user?.role === 'Compliance Officer' || user?.role === 'Admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Scale className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Conflict of Interest Governance</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Mandatory disclosure portal for financial interests, secondary directorships, gifts, and vendor relationships.
          </p>
        </div>

        <button
          onClick={() => navigate('/conflicts/raise')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Declare Conflict</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          onClick={() => navigate('/conflicts/raise')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <PlusCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">Raise Declaration</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Disclose secondary commercial interests, vendor relations, or advisory appointments for legal clearance.
          </p>
          <span className="text-xs font-semibold text-purple-400 group-hover:underline">Submit declaration &rarr;</span>
        </div>

        <div
          onClick={() => navigate('/conflicts/my')}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <ListFilter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">My Declarations</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Track official compliance rulings, approvals, conditions, and declaration codes (e.g. DEC-2026-001).
          </p>
          <span className="text-xs font-semibold text-indigo-400 group-hover:underline">View my declarations &rarr;</span>
        </div>

        <div
          onClick={() => navigate(isCompliance ? '/conflicts/review' : '/access-denied')}
          className={`p-6 rounded-2xl bg-slate-900 border transition-all hover:-translate-y-1 group ${
            isCompliance ? 'border-slate-800 hover:border-purple-500/40 cursor-pointer' : 'border-slate-800/50 opacity-75'
          }`}
        >
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 w-fit mb-4 group-hover:scale-110 transition-transform">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-white">Compliance Review</h3>
            {!isCompliance && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Compliance Officer
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Adjudicate employee conflict declarations, verify supporting charters, and issue binding approval or rejection rulings.
          </p>
          <span className="text-xs font-semibold text-purple-400 group-hover:underline">
            {isCompliance ? 'Open compliance queue &rarr;' : 'Restricted to Compliance Officer / Admin'}
          </span>
        </div>
      </div>
    </div>
  );
};
