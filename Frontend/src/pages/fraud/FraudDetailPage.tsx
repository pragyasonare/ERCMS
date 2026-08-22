import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, User, Calendar, FileText, ShieldCheck, Scale } from 'lucide-react';
import { fraudService } from '../../services/fraudService';
import { FraudCase } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorState } from '../../components/ErrorState';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const FraudDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [fraudCase, setFraudCase] = useState<FraudCase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await fraudService.getById(Number(id));
        setFraudCase(res);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load fraud case details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (isLoading) {
    return <LoadingSpinner text="Loading fraud investigation record..." className="py-20" />;
  }

  if (error || !fraudCase) {
    return <ErrorState message={error || 'Fraud record not found.'} onRetry={() => navigate('/fraud/my')} />;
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
              <span className="font-mono text-xs text-blue-400 font-bold">FRAUD CASE #{fraudCase.id}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-950/60 border border-blue-800 text-blue-300 text-xs font-semibold">
                {fraudCase.fraudType}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">{fraudCase.subject}</h1>
          </div>
          <StatusBadge status={fraudCase.status} size="md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-blue-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Complainant</span>
              <span className="font-bold text-slate-200">{fraudCase.employeeName}</span>
              <span className="text-slate-400 block text-[11px]">{fraudCase.employeeDepartment} ({fraudCase.employeeUserId})</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-indigo-400">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Reported On</span>
              <span className="font-bold text-slate-200">{formatDate(fraudCase.createdAt)}</span>
              <span className="text-slate-400 block text-[11px]">Last update: {formatDate(fraudCase.updatedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-purple-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Investigator</span>
              <span className="font-bold text-slate-200">{fraudCase.investigatedByName || 'Compliance Officer'}</span>
              <span className="text-slate-400 block text-[11px]">{fraudCase.statusReason || 'Pending conclusion'}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Allegations & Incident Details</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
            {fraudCase.description}
          </div>
        </div>

        {fraudCase.evidence && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Submitted Forensic Evidence</h3>
            <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-200">{fraudCase.evidence}</span>
              </div>
              <a
                href={fileService.getFileUrl(fraudCase.evidence)}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 rounded-xl text-xs font-bold transition-all"
              >
                Download Evidence
              </a>
            </div>
          </div>
        )}

        {/* Investigation & Action Taken */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400">Forensic Investigation Result</h3>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 min-h-[100px]">
              {fraudCase.investigationResult ? (
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">{fraudCase.investigationResult}</p>
              ) : (
                <p className="text-xs text-slate-500 italic">Investigation currently in progress.</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Corrective Action Taken</h3>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 min-h-[100px]">
              {fraudCase.actionTaken ? (
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">{fraudCase.actionTaken}</p>
              ) : (
                <p className="text-xs text-slate-500 italic">No formal corrective actions finalized yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
