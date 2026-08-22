import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquareWarning, CheckSquare, Eye, Edit3, Filter } from 'lucide-react';
import { grievanceService } from '../../services/grievanceService';
import { Grievance, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

export const HRReviewGrievancesPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [data, setData] = useState<PagedResult<Grievance>>({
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

  // Review Modal State
  const [selectedGrievance, setSelectedGrievance] = useState<Grievance | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'In Progress' | 'Resolved' | 'Rejected'>('In Progress');
  const [hrRemarks, setHrRemarks] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchGrievances = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await grievanceService.getAll({
        page,
        pageSize: 10,
        search,
        status: statusFilter,
      });
      setData(res);
    } catch {
      // Error handled
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  const handleOpenReview = (g: Grievance, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedGrievance(g);
    setReviewStatus(g.status === 'Pending' ? 'In Progress' : (g.status as any));
    setHrRemarks(g.hrRemarks || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGrievance) return;
    if (!hrRemarks.trim()) {
      toastError('Please provide HR remarks explaining the action taken or triage notes.');
      return;
    }

    setIsSubmittingReview(true);
    try {
      await grievanceService.review(selectedGrievance.id, {
        status: reviewStatus,
        hrRemarks: hrRemarks.trim(),
      });
      success(`Grievance #${selectedGrievance.id} updated to ${reviewStatus}.`, 'Review Recorded');
      setSelectedGrievance(null);
      fetchGrievances();
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to update grievance review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const columns: Column<Grievance>[] = [
    {
      header: 'ID',
      accessor: 'id',
      render: (item) => <span className="font-mono text-xs text-indigo-400">#{item.id}</span>,
    },
    {
      header: 'Employee',
      accessor: 'employeeName',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-200 text-xs">{item.employeeName}</p>
          <p className="text-[11px] text-slate-400">{item.employeeDepartment} &bull; {item.employeeUserId}</p>
        </div>
      ),
    },
    {
      header: 'Subject & Description',
      accessor: 'subject',
      render: (item) => (
        <div className="max-w-xs md:max-w-sm">
          <p className="font-bold text-slate-100 line-clamp-1">{item.subject}</p>
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.description}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (item) => (
        <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 text-xs border border-slate-700">
          {item.category}
        </span>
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
          className="flex items-center gap-1.5 px-3 py-1.5 bg-pink-600/20 hover:bg-pink-600 text-pink-300 hover:text-white border border-pink-500/30 rounded-xl text-xs font-semibold transition-all shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Review</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">HR Grievance Review & Triage</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Official Human Resources workspace for reviewing, investigating, and resolving employee grievances.
          </p>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by subject, description, employee name or ID..."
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
              <option value="Pending">Pending Triage</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data.items}
        isLoading={isLoading}
        totalCount={data.totalCount}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        onRowClick={(item) => navigate(`/grievances/${item.id}`)}
        emptyTitle="No grievances awaiting review"
        emptyDescription="All submitted grievances in this category have been processed."
      />

      {/* HR Review Action Modal */}
      <Modal
        isOpen={!!selectedGrievance}
        onClose={() => setSelectedGrievance(null)}
        title={`Review Grievance #${selectedGrievance?.id}`}
        subtitle={`Submitted by ${selectedGrievance?.employeeName} (${selectedGrievance?.employeeDepartment})`}
        maxWidth="lg"
      >
        {selectedGrievance && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div>
                <span className="text-slate-500 font-semibold block">Subject:</span>
                <span className="font-bold text-slate-200 text-sm">{selectedGrievance.subject}</span>
              </div>
              <div>
                <span className="text-slate-500 font-semibold block">Description:</span>
                <p className="text-slate-300 whitespace-pre-wrap leading-relaxed mt-0.5">{selectedGrievance.description}</p>
              </div>
              <div className="flex items-center gap-4 pt-1">
                <div>
                  <span className="text-slate-500 block">Category:</span>
                  <span className="font-semibold text-pink-400">{selectedGrievance.category}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Current Status:</span>
                  <StatusBadge status={selectedGrievance.status} size="sm" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Update Status Decision <span className="text-rose-400">*</span>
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
                HR Remarks & Action Notes <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={hrRemarks}
                onChange={(e) => setHrRemarks(e.target.value)}
                placeholder="Enter official investigation findings, mediation steps, or resolution remarks..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedGrievance(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingReview}
                className="px-5 py-2 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-pink-600/30 transition-all disabled:opacity-50"
              >
                {isSubmittingReview ? 'Updating...' : 'Save Decision'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
