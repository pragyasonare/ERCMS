import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageSquareWarning, ArrowLeft, User, Calendar, FileText, CheckCircle2, Clock, Shield } from 'lucide-react';
import { grievanceService } from '../../services/grievanceService';
import { Grievance } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorState } from '../../components/ErrorState';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';
import { useAuth } from '../../context/AuthContext';

export const GrievanceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [grievance, setGrievance] = useState<Grievance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await grievanceService.getById(Number(id));
        setGrievance(res);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load grievance details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (isLoading) {
    return <LoadingSpinner text="Retrieving grievance record..." className="py-20" />;
  }

  if (error || !grievance) {
    return <ErrorState message={error || 'Grievance not found.'} onRetry={() => navigate('/grievances/my')} />;
  }

  const isHR = user?.role === 'HR' || user?.role === 'Admin';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-indigo-400 font-bold">CASE #{grievance.id}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
                {grievance.category}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">{grievance.subject}</h1>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={grievance.status} size="md" />
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-indigo-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Complainant</span>
              <span className="font-bold text-slate-200">{grievance.employeeName}</span>
              <span className="text-slate-400 block text-[11px]">{grievance.employeeDepartment} ({grievance.employeeUserId})</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-pink-400">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Submitted At</span>
              <span className="font-bold text-slate-200">{formatDate(grievance.createdAt)}</span>
              <span className="text-slate-400 block text-[11px]">Last update: {formatDate(grievance.updatedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-emerald-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">HR Reviewer</span>
              <span className="font-bold text-slate-200">{grievance.reviewedByName || 'Pending Assignment'}</span>
              <span className="text-slate-400 block text-[11px]">{grievance.reviewedByName ? 'Assigned Officer' : 'In triage pool'}</span>
            </div>
          </div>
        </div>

        {/* Detailed Narrative */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Grievance Narrative & Particulars</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
            {grievance.description}
          </div>
        </div>

        {/* Supporting Document */}
        {grievance.supportingDocument && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Attached Evidence</h3>
            <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-200">{grievance.supportingDocument}</span>
              </div>
              <a
                href={fileService.getFileUrl(grievance.supportingDocument)}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 rounded-xl text-xs font-bold transition-all"
              >
                Download / Preview
              </a>
            </div>
          </div>
        )}

        {/* HR Remarks and Resolution */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-pink-400">Human Resources Resolution & Remarks</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
            {grievance.hrRemarks ? (
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{grievance.hrRemarks}</p>
            ) : (
              <p className="text-xs text-slate-500 italic">No formal HR remarks recorded yet. Case is in preliminary review.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
