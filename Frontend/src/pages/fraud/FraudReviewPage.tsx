import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, CheckSquare, Edit3, Filter, FileText } from 'lucide-react';
import { fraudService } from '../../services/fraudService';
import { FraudCase, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const FraudReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [data, setData] = useState<PagedResult<FraudCase>>({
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
  const [selectedCase, setSelectedCase] = useState<FraudCase | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'In Progress' | 'Resolved' | 'Rejected'>('In Progress');
  const [investigationResult, setInvestigationResult] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [statusReason, setStatusReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFrauds = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fraudService.getAll({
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
    fetchFrauds();
  }, [fetchFrauds]);

  const handleOpenReview = (f: FraudCase, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCase(f);
    setReviewStatus(f.status === 'Pending' ? 'In Progress' : (f.status as any));
    setInvestigationResult(f.investigationResult || '');
    setActionTaken(f.actionTaken || '');
    setStatusReason(f.statusReason || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    if (!investigationResult.trim() || !actionTaken.trim()) {
      toastError('Please fill in both the investigation findings and the corrective action taken.');
      return;
    }

    setIsSubmitting(true);
    try {
      await fraudService.review(selectedCase.id, {
        status: reviewStatus,
        investigationResult: investigationResult.trim(),
        actionTaken: actionTaken.trim(),
        statusReason: statusReason.trim() || undefined,
      });
      success(`Fraud Case #${selectedCase.id} investigation saved.`, 'Compliance Record Updated');
      setSelectedCase(null);
      fetchFrauds();
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to update fraud review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<FraudCase>[] = [
    {
      header: 'ID',
      accessor: 'id',
      render: (item) => <span className="font-mono text-xs text-indigo-400">#{item.id}</span>,
    },
    {
      header: 'Complainant',
      accessor: 'employeeName',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-200 text-xs">{item.employeeName}</p>
          <p className="text-[11px] text-slate-400">{item.employeeDepartment}</p>
        </div>
      ),
    },
    {
      header: 'Subject & Misconduct Type',
      accessor: 'subject',
      render: (item) => (
        <div className="max-w-xs md:max-w-sm">
          <p className="font-bold text-slate-100 line-clamp-1">{item.subject}</p>
          <p className="text-xs text-blue-400 font-semibold mt-0.5">{item.fraudType}</p>
        </div>
      ),
    },
    {
      header: 'Evidence',
      accessor: 'evidence',
      render: (item) =>
        item.evidence ? (
          <a
            href={fileService.getFileUrl(item.evidence)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View File</span>
          </a>
        ) : (
          <span className="text-xs text-slate-500">None</span>
        ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Date',
      accessor: 'createdAt',
      render: (item) => <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>,
    },
    {
      header: 'Action',
      render: (item) => (
        <button
          onClick={(e) => handleOpenReview(item, e)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 rounded-xl text-xs font-semibold transition-all shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Investigate</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Compliance Fraud Investigation Queue</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Restricted to Compliance Officers & Corporate Ethics Tribunal for forensic review and disposition.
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
          placeholder="Search by case title, fraud type, or employee..."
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
        onRowClick={(item) => navigate(`/fraud/${item.id}`)}
        emptyTitle="No fraud cases awaiting review"
        emptyDescription="All fraud reports have been investigated and closed."
      />

      {/* Investigation Modal */}
      <Modal
        isOpen={!!selectedCase}
        onClose={() => setSelectedCase(null)}
        title={`Investigate Fraud Case #${selectedCase?.id}`}
        subtitle={`${selectedCase?.fraudType} reported by ${selectedCase?.employeeName}`}
        maxWidth="xl"
      >
        {selectedCase && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div>
                <span className="text-slate-500 font-semibold block">Case Title:</span>
                <span className="font-bold text-slate-200 text-sm">{selectedCase.subject}</span>
              </div>
              <div>
                <span className="text-slate-500 font-semibold block">Allegation Narrative:</span>
                <p className="text-slate-300 whitespace-pre-wrap leading-relaxed mt-0.5">{selectedCase.description}</p>
              </div>
              {selectedCase.evidence && (
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-slate-500 block">Submitted Evidence:</span>
                  <a
                    href={fileService.getFileUrl(selectedCase.evidence)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline font-bold inline-flex items-center gap-1 mt-0.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Download Evidence File ({selectedCase.evidence})</span>
                  </a>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Investigation Status Decision <span className="text-rose-400">*</span>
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
                Forensic Investigation Findings & Evidence Audit <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={investigationResult}
                onChange={(e) => setInvestigationResult(e.target.value)}
                placeholder="Log internal audit records, ledger checks, interview transcripts, and forensic verification..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Corrective Action Taken & Sanctions <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder="Disciplinary measures, restitution, system access revocation, legal referral, or policy amendments..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Status Reason / Disposition Rationale</label>
              <input
                type="text"
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                placeholder="e.g. Substantiated by audit and restitution paid"
                className="w-full px-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Recording...' : 'Save Investigation Record'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
