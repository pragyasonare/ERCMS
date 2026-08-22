import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquareWarning,
  ShieldAlert,
  Flame,
  Scale,
  Building2,
  FileBarChart,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowUpRight,
  PlusCircle,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { DashboardSummary } from '../types';
import { DashboardCard } from '../components/DashboardCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorState } from '../components/ErrorState';
import { StatusBadge } from '../components/StatusBadge';
import { formatTimeAgo } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getSummary();
      setSummary(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load enterprise compliance metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner text="Computing enterprise compliance KPIs..." className="py-24" />;
  }

  if (error || !summary) {
    return <ErrorState message={error || 'Failed to load data.'} onRetry={fetchDashboardData} />;
  }

  const isEmployee = user?.role === 'Employee';

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/60 via-slate-900 to-slate-950 border border-indigo-500/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Enterprise Risk & Compliance Governance</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome back, {user?.fullName}
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Logged in as <strong className="text-indigo-400 font-bold">{user?.role}</strong> &bull; Department:{' '}
              <span className="text-slate-300">{user?.department}</span>. All organizational compliance streams are operational.
            </p>
          </div>

          {/* Quick Actions based on Role */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/grievances/raise')}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Raise Issue</span>
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700/60 transition-all"
            >
              <FileBarChart className="w-4 h-4 text-indigo-400" />
              <span>Reports</span>
            </button>
          </div>
        </div>

        {/* Decorative background flare */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <DashboardCard
          title="Total Cases"
          value={summary.totalCases}
          subtitle="All 5 compliance modules"
          icon={ShieldCheck}
          color="indigo"
        />
        <DashboardCard
          title="Pending Triage"
          value={summary.totalPending}
          subtitle="Requires initial action"
          icon={Clock}
          color="amber"
        />
        <DashboardCard
          title="In Progress"
          value={summary.totalInProgress}
          subtitle="Under investigation"
          icon={Eye}
          color="cyan"
        />
        <DashboardCard
          title="Resolved / Approved"
          value={summary.totalResolvedOrApproved}
          subtitle="Successfully closed"
          icon={CheckCircle2}
          color="emerald"
        />
        <DashboardCard
          title="Resolution Rate"
          value={`${summary.resolutionRate}%`}
          subtitle={`${summary.totalRejected} cases rejected`}
          icon={Scale}
          color="purple"
        />
      </div>

      {/* Five Core Modules Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Compliance Modules</h2>
            <p className="text-xs text-slate-400">Core organizational digital review workflows</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Module 1: Grievance */}
          <div
            onClick={() => navigate('/grievances')}
            className="group p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-pink-500/40 transition-all duration-300 cursor-pointer shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 group-hover:scale-110 transition-transform">
                <MessageSquareWarning className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-pink-400 transition-colors" />
            </div>
            <h3 className="text-base font-bold text-white mt-4 group-hover:text-pink-300 transition-colors">
              Grievance Management
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Workplace conflicts, compensation disputes, harassment, and discrimination reporting.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-center">
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-slate-400 block">Total</span>
                <span className="text-sm font-bold text-slate-200">{summary.grievances.total}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-amber-400 block">Pending</span>
                <span className="text-sm font-bold text-amber-300">{summary.grievances.pending}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-emerald-400 block">Resolved</span>
                <span className="text-sm font-bold text-emerald-300">{summary.grievances.resolvedOrApproved}</span>
              </div>
            </div>
          </div>

          {/* Module 2: Fraud */}
          <div
            onClick={() => navigate('/fraud')}
            className="group p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 cursor-pointer shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
            </div>
            <h3 className="text-base font-bold text-white mt-4 group-hover:text-blue-300 transition-colors">
              Fraud Management
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Whistleblower reports, financial embezzlement, bribery, data theft, and corruption investigations.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-center">
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-slate-400 block">Total</span>
                <span className="text-sm font-bold text-slate-200">{summary.fraud.total}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-amber-400 block">Pending</span>
                <span className="text-sm font-bold text-amber-300">{summary.fraud.pending}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-emerald-400 block">Resolved</span>
                <span className="text-sm font-bold text-emerald-300">{summary.fraud.resolvedOrApproved}</span>
              </div>
            </div>
          </div>

          {/* Module 3: Incident */}
          <div
            onClick={() => navigate('/incidents')}
            className="group p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-amber-500/40 transition-all duration-300 cursor-pointer shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:scale-110 transition-transform">
                <Flame className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
            </div>
            <h3 className="text-base font-bold text-white mt-4 group-hover:text-amber-300 transition-colors">
              Workplace Incidents
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Physical injuries, security breaches, equipment failures, safety hazards, and spillages.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-center">
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-slate-400 block">Total</span>
                <span className="text-sm font-bold text-slate-200">{summary.incidents.total}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-amber-400 block">Pending</span>
                <span className="text-sm font-bold text-amber-300">{summary.incidents.pending}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-emerald-400 block">Resolved</span>
                <span className="text-sm font-bold text-emerald-300">{summary.incidents.resolvedOrApproved}</span>
              </div>
            </div>
          </div>

          {/* Module 4: Conflict of Interest */}
          <div
            onClick={() => navigate('/conflicts')}
            className="group p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-purple-500/40 transition-all duration-300 cursor-pointer shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                <Scale className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
            </div>
            <h3 className="text-base font-bold text-white mt-4 group-hover:text-purple-300 transition-colors">
              Conflict of Interest
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Financial disclosures, external directorships, gifts/hospitality, and vendor relations.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-center">
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-slate-400 block">Total</span>
                <span className="text-sm font-bold text-slate-200">{summary.conflicts.total}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-amber-400 block">Pending</span>
                <span className="text-sm font-bold text-amber-300">{summary.conflicts.pending}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-emerald-400 block">Approved</span>
                <span className="text-sm font-bold text-emerald-300">{summary.conflicts.resolvedOrApproved}</span>
              </div>
            </div>
          </div>

          {/* Module 5: Vendors */}
          <div
            onClick={() => navigate('/vendors/list')}
            className="group p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 cursor-pointer shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
            </div>
            <h3 className="text-base font-bold text-white mt-4 group-hover:text-emerald-300 transition-colors">
              Vendor Management
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Vendor onboarding, third-party risk assessments, contract vetting, and procurement approvals.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-center">
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-slate-400 block">Total</span>
                <span className="text-sm font-bold text-slate-200">{summary.vendors.total}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-amber-400 block">Pending</span>
                <span className="text-sm font-bold text-amber-300">{summary.vendors.pending}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60">
                <span className="text-xs text-emerald-400 block">Approved</span>
                <span className="text-sm font-bold text-emerald-300">{summary.vendors.resolvedOrApproved}</span>
              </div>
            </div>
          </div>

          {/* Module 6: Reports */}
          <div
            onClick={() => navigate('/reports')}
            className="group p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-indigo-500/40 transition-all duration-300 cursor-pointer shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:scale-110 transition-transform">
                <FileBarChart className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
            </div>
            <h3 className="text-base font-bold text-white mt-4 group-hover:text-indigo-300 transition-colors">
              Compliance Reports
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Audit trail logs, SLA tracking, executive risk summaries, and regulatory compliance reports.
            </p>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
              <span>View full analytics</span>
              <span className="text-indigo-400 font-bold group-hover:translate-x-1 transition-transform">Explore &rarr;</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Live Feed */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Recent Organizational Activity</h3>
            <p className="text-xs text-slate-400">Chronological feed of cases submitted and reviewed across all units</p>
          </div>
        </div>

        <div className="divide-y divide-slate-800/60">
          {summary.recentActivities.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No recent activity found.</p>
          ) : (
            summary.recentActivities.map((act) => (
              <div key={`${act.module}-${act.id}`} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-indigo-400 shrink-0">
                    {act.module === 'Grievance' && <MessageSquareWarning className="w-4 h-4 text-pink-400" />}
                    {act.module === 'Fraud' && <ShieldAlert className="w-4 h-4 text-blue-400" />}
                    {act.module === 'Incident' && <Flame className="w-4 h-4 text-amber-400" />}
                    {act.module === 'Conflict of Interest' && <Scale className="w-4 h-4 text-purple-400" />}
                    {act.module === 'Vendor' && <Building2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-200 truncate">{act.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      <span className="font-semibold text-slate-300">{act.module}</span> &bull; {act.typeOrCategory} &bull; by{' '}
                      <span className="text-slate-300">{act.submitterName}</span> ({act.submitterDepartment})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={act.status} size="sm" />
                  <span className="text-[11px] text-slate-500 hidden sm:inline">{formatTimeAgo(act.createdAt)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
