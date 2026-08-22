import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, CheckSquare, Edit3, Filter, FileText } from 'lucide-react';
import { conflictService } from '../../services/conflictService';
import { ConflictDeclaration, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const ConflictReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [data, setData] = useState<PagedResult<ConflictDeclaration>>({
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

  // Modal State
  const [selectedConflict, setSelectedConflict] = useState<ConflictDeclaration | null>(null);
  const [decisionStatus, setDecisionStatus] = useState<'Approved' | 'Rejected'>('Approved');
  const [decision, setDecision] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchConflicts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await conflictService.getAll({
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
    fetchConflicts();
  }, [fetchConflicts]);

  const handleOpenReview = (c: ConflictDeclaration, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedConflict(c);
    setDecisionStatus(c.status === 'Rejected' ? 'Rejected' : 'Approved');
    setDecision(c.decision || '');
  };

  const handleSaveDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConflict) return;
    if (!decision.trim()) {
      toastError('Please provide the compliance legal decision rationale and recusal instructions.');
      return;
    }

    setIsSubmitting(true);
    try {
      await conflictService.review(selectedConflict.id, {
        status: decisionStatus,
        decision: decision.trim(),
      });
      success(`Declaration ${selectedConflict.declarationId} marked as ${decisionStatus}.`, 'Ruling Saved');
      setSelectedConflict(null);
      fetchConflicts();
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to update declaration review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<ConflictDeclaration>[] = [
    {
      header: 'Declaration ID',
      accessor: 'declarationId',
      render: (item) => <span className="font-mono text-xs text-purple-400 font-bold">{item.declarationId}</span>,
    },
    {
      header: 'Employee',
      accessor: 'employeeName',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-200 text-xs">{item.employeeName}</p>
          <p className="text-[11px] text-slate-400">{item.employeeDepartment}</p>
        </div>
      ),
    },
    {
      header: 'Subject & Conflict Type',
      accessor: 'subject',
      render: (item) => (
        <div className="max-w-xs md:max-w-sm">
          <p className="font-bold text-slate-100 line-clamp-1">{item.subject}</p>
          <p className="text-xs text-purple-400 font-semibold mt-0.5">{item.conflictType}</p>
        </div>
      ),
    },
    {
      header: 'Document',
      accessor: 'supportingDocument',
      render: (item) =>
        item.supportingDocument ? (
          <a
            href={fileService.getFileUrl(item.supportingDocument)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Attachment</span>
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
      header: 'Declared',
      accessor: 'createdAt',
      render: (item) => <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>,
    },
    {
      header: 'Action',
      render: (item) => (
        <button
          onClick={(e) => handleOpenReview(item, e)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-xl text-xs font-semibold transition-all shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Adjudicate</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Conflict of Interest Adjudication Queue</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Restricted to Compliance Officers for legal assessment, conflict waivers, and recusal mandates.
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
          placeholder="Search by declaration code, subject, employee..."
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
              <option value="Pending">Pending Review</option>
              <option value="Approved">Approved</option>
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
        onRowClick={(item) => navigate(`/conflicts/${item.id}`)}
        emptyTitle="No conflict declarations pending review"
        emptyDescription="All employee disclosures have been reviewed."
      />

      {/* Decision Modal */}
      <Modal
        isOpen={!!selectedConflict}
        onClose={() => setSelectedConflict(null)}
        title={`Adjudicate: ${selectedConflict?.declarationId}`}
        subtitle={`Submitted by ${selectedConflict?.employeeName} (${selectedConflict?.conflictType})`}
        maxWidth="xl"
      >
        {selectedConflict && (
          <form onSubmit={handleSaveDecision} className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 text-sm">{selectedConflict.subject}</span>
                <span className="font-mono text-purple-400 font-bold">{selectedConflict.declarationId}</span>
              </div>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{selectedConflict.description}</p>
              {selectedConflict.supportingDocument && (
                <div className="pt-2 border-t border-slate-800">
                  <a
                    href={fileService.getFileUrl(selectedConflict.supportingDocument)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Disclosure Document ({selectedConflict.supportingDocument})</span>
                  </a>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Compliance Ruling <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDecisionStatus('Approved')}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all ${
                    decisionStatus === 'Approved'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Approve (Permitted / Conditional)
                </button>
                <button
                  type="button"
                  onClick={() => setDecisionStatus('Rejected')}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all ${
                    decisionStatus === 'Rejected'
                      ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Reject (Prohibited / Recusal Mandated)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Formal Decision Rationale & Mandatory Recusal Conditions <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                placeholder="Log statutory grounds, required recusal scopes, policy references, or approval conditions..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedConflict(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Issuing Ruling...' : 'Issue Formal Ruling'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
