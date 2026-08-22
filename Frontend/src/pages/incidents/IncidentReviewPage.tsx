import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, CheckSquare, Edit3, Filter, FileText } from 'lucide-react';
import { incidentService } from '../../services/incidentService';
import { IncidentReport, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { SeverityBadge } from '../../components/SeverityBadge';
import { Modal } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const IncidentReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [data, setData] = useState<PagedResult<IncidentReport>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  // Review Modal
  const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'In Progress' | 'Resolved' | 'Rejected'>('In Progress');
  const [investigationResult, setInvestigationResult] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchIncidents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await incidentService.getAll({
        page,
        pageSize: 10,
        search,
        status: statusFilter,
      });
      setData(res);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const handleOpenReview = (i: IncidentReport, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIncident(i);
    setReviewStatus(i.status === 'Pending' ? 'In Progress' : (i.status as any));
    setInvestigationResult(i.investigationResult || '');
    setActionTaken(i.actionTaken || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;
    if (!investigationResult.trim() || !actionTaken.trim()) {
      toastError('Please fill in both the safety investigation notes and containment actions taken.');
      return;
    }

    setIsSubmitting(true);
    try {
      await incidentService.review(selectedIncident.id, {
        status: reviewStatus,
        investigationResult: investigationResult.trim(),
        actionTaken: actionTaken.trim(),
      });
      success(`Incident #${selectedIncident.id} safety assessment updated.`, 'Review Saved');
      setSelectedIncident(null);
      fetchIncidents();
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to update incident review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<IncidentReport>[] = [
    {
      header: 'ID',
      accessor: 'id',
      render: (item) => <span className="font-mono text-xs text-amber-400">#{item.id}</span>,
    },
    {
      header: 'Reporter',
      accessor: 'employeeName',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-200 text-xs">{item.employeeName}</p>
          <p className="text-[11px] text-slate-400">{item.employeeDepartment}</p>
        </div>
      ),
    },
    {
      header: 'Subject & Incident Type',
      accessor: 'subject',
      render: (item) => (
        <div className="max-w-xs md:max-w-sm">
          <p className="font-bold text-slate-100 line-clamp-1">{item.subject}</p>
          <p className="text-xs text-amber-400 font-semibold mt-0.5">{item.incidentType}</p>
        </div>
      ),
    },
    {
      header: 'Severity',
      accessor: 'severity',
      render: (item) => <SeverityBadge severity={item.severity} />,
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Reported',
      accessor: 'createdAt',
      render: (item) => <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>,
    },
    {
      header: 'Action',
      render: (item) => (
        <button
          onClick={(e) => handleOpenReview(item, e)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 rounded-xl text-xs font-semibold transition-all shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Triage</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Workplace Safety & Incident Review</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Safety Officer triage queue for hazard investigations, containment verification, and OSHA/compliance logging.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search incidents by subject, classification, or reporter..."
          className="flex-1 max-w-md"
        />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data.items}
        isLoading={isLoading}
        totalCount={data.totalCount}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        onRowClick={(item) => navigate(`/incidents/${item.id}`)}
        emptyTitle="No incidents requiring triage"
        emptyDescription="All workplace incidents have been investigated."
      />

      {/* Review Modal */}
      <Modal
        isOpen={!!selectedIncident}
        onClose={() => setSelectedIncident(null)}
        title={`Safety Review: Incident #${selectedIncident?.id}`}
        subtitle={`${selectedIncident?.incidentType} (${selectedIncident?.severity} Severity)`}
        maxWidth="xl"
      >
        {selectedIncident && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 text-sm">{selectedIncident.subject}</span>
                <SeverityBadge severity={selectedIncident.severity} />
              </div>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{selectedIncident.description}</p>
              {selectedIncident.evidence && (
                <div className="pt-2 border-t border-slate-800">
                  <a
                    href={fileService.getFileUrl(selectedIncident.evidence)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Attached Evidence ({selectedIncident.evidence})</span>
                  </a>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Resolution Status <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['In Progress', 'Resolved', 'Rejected'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setReviewStatus(st)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      reviewStatus === st
                        ? st === 'Resolved'
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30'
                          : st === 'Rejected'
                          ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30'
                          : 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Safety Officer Investigation Findings <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={investigationResult}
                onChange={(e) => setInvestigationResult(e.target.value)}
                placeholder="Log physical site inspection, equipment diagnostics, root cause, and CCTV or witness review..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Corrective & Preventative Safety Action (CAPA) <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder="Details of physical repairs, hazard containment, PPE rollout, or safety briefing conducted..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-600/30 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Recording...' : 'Update Safety Log'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
