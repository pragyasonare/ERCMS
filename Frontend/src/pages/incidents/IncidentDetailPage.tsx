import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Flame, ArrowLeft, User, Calendar, FileText, ShieldAlert } from 'lucide-react';
import { incidentService } from '../../services/incidentService';
import { IncidentReport } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { SeverityBadge } from '../../components/SeverityBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorState } from '../../components/ErrorState';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<IncidentReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await incidentService.getById(Number(id));
        setIncident(res);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load incident details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (isLoading) {
    return <LoadingSpinner text="Retrieving incident dossier..." className="py-20" />;
  }

  if (error || !incident) {
    return <ErrorState message={error || 'Incident report not found.'} onRetry={() => navigate('/incidents/my')} />;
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
              <span className="font-mono text-xs text-amber-400 font-bold">INCIDENT #{incident.id}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
                {incident.incidentType}
              </span>
              <SeverityBadge severity={incident.severity} />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">{incident.subject}</h1>
          </div>
          <StatusBadge status={incident.status} size="md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-amber-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Reporter</span>
              <span className="font-bold text-slate-200">{incident.employeeName}</span>
              <span className="text-slate-400 block text-[11px]">{incident.employeeDepartment} ({incident.employeeUserId})</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-indigo-400">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Logged At</span>
              <span className="font-bold text-slate-200">{formatDate(incident.createdAt)}</span>
              <span className="text-slate-400 block text-[11px]">Updated: {formatDate(incident.updatedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-emerald-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Safety Officer</span>
              <span className="font-bold text-slate-200">{incident.investigatedByName || 'Pending Assignment'}</span>
              <span className="text-slate-400 block text-[11px]">EHS Directorate</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Incident Narrative & Location Context</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
            {incident.description}
          </div>
        </div>

        {incident.evidence && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Diagnostic Logs & Photos</h3>
            <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-200">{incident.evidence}</span>
              </div>
              <a
                href={fileService.getFileUrl(incident.evidence)}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 rounded-xl text-xs font-bold transition-all"
              >
                View Evidence
              </a>
            </div>
          </div>
        )}

        {/* Safety Investigation & Action */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">Safety Officer Investigation</h3>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 min-h-[100px]">
              {incident.investigationResult ? (
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">{incident.investigationResult}</p>
              ) : (
                <p className="text-xs text-slate-500 italic">Investigation underway by safety inspectors.</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Corrective Action Taken</h3>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 min-h-[100px]">
              {incident.actionTaken ? (
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">{incident.actionTaken}</p>
              ) : (
                <p className="text-xs text-slate-500 italic">No formal safety actions finalized yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
