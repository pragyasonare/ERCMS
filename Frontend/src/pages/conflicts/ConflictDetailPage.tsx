import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Scale, ArrowLeft, User, Calendar, FileText, CheckCircle2, Shield } from 'lucide-react';
import { conflictService } from '../../services/conflictService';
import { ConflictDeclaration } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorState } from '../../components/ErrorState';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const ConflictDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [conflict, setConflict] = useState<ConflictDeclaration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await conflictService.getById(Number(id));
        setConflict(res);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load declaration details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (isLoading) {
    return <LoadingSpinner text="Retrieving conflict disclosure record..." className="py-20" />;
  }

  if (error || !conflict) {
    return <ErrorState message={error || 'Declaration not found.'} onRetry={() => navigate('/conflicts/my')} />;
  }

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-purple-400 font-bold">{conflict.declarationId}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
                {conflict.conflictType}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">{conflict.subject}</h1>
          </div>
          <StatusBadge status={conflict.status} size="md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-purple-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Declaring Employee</span>
              <span className="font-bold text-slate-200">{conflict.employeeName}</span>
              <span className="text-slate-400 block text-[11px]">{conflict.employeeDepartment} ({conflict.employeeUserId})</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-indigo-400">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Filed On</span>
              <span className="font-bold text-slate-200">{formatDate(conflict.createdAt)}</span>
              <span className="text-slate-400 block text-[11px]">Updated: {formatDate(conflict.updatedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-emerald-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Compliance Officer</span>
              <span className="font-bold text-slate-200">{conflict.complianceOfficerName || 'Under Review'}</span>
              <span className="text-slate-400 block text-[11px]">Office of Ethics</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Disclosure Declaration Specifics</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
            {conflict.description}
          </div>
        </div>

        {conflict.supportingDocument && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Supporting Disclosure Documents</h3>
            <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-200">{conflict.supportingDocument}</span>
              </div>
              <a
                href={fileService.getFileUrl(conflict.supportingDocument)}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-xl text-xs font-bold transition-all"
              >
                Download Document
              </a>
            </div>
          </div>
        )}

        {/* Compliance Decision */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400">Compliance Adjudication & Decision</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
            {conflict.decision ? (
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{conflict.decision}</p>
            ) : (
              <p className="text-xs text-slate-500 italic">No formal ruling logged yet. Declaration is in legal evaluation queue.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
