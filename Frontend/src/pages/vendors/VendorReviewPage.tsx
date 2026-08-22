import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckSquare, Edit3, Filter, FileText } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { Vendor, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';

export const VendorReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [data, setData] = useState<PagedResult<Vendor>>({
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
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'Approved' | 'Rejected' | 'Under Review' | 'Suspended'>('Approved');
  const [procurementRemarks, setProcurementRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchVendors = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await vendorService.getAll({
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
    fetchVendors();
  }, [fetchVendors]);

  const handleOpenReview = (v: Vendor, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedVendor(v);
    setReviewStatus(v.status === 'Pending' ? 'Approved' : (v.status as any));
    setProcurementRemarks(v.procurementRemarks || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendor) return;
    if (!procurementRemarks.trim()) {
      toastError('Please enter procurement vetting remarks.');
      return;
    }

    setIsSubmitting(true);
    try {
      await vendorService.review(selectedVendor.id, {
        status: reviewStatus,
        procurementRemarks: procurementRemarks.trim(),
      });
      success(`Vendor "${selectedVendor.vendorName}" marked as ${reviewStatus}.`, 'Procurement Review Recorded');
      setSelectedVendor(null);
      fetchVendors();
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to update vendor review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<Vendor>[] = [
    {
      header: 'Vendor Name & Category',
      accessor: 'vendorName',
      render: (item) => (
        <div className="max-w-xs md:max-w-sm">
          <p className="font-bold text-slate-100 line-clamp-1">{item.vendorName}</p>
          <p className="text-xs text-cyan-400 font-semibold mt-0.5">{item.vendorType}</p>
        </div>
      ),
    },
    {
      header: 'Contact Person & Email',
      accessor: 'contactPerson',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-200 text-xs">{item.contactPerson}</p>
          <p className="text-[11px] text-slate-400">{item.email}</p>
        </div>
      ),
    },
    {
      header: 'Vetting Status',
      accessor: 'status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Supporting Document',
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
            <span>View Attachment</span>
          </a>
        ) : (
          <span className="text-xs text-slate-500">None</span>
        ),
    },
    {
      header: 'Submitted',
      accessor: 'createdAt',
      render: (item) => <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>,
    },
    {
      header: 'Action',
      render: (item) => (
        <button
          onClick={(e) => handleOpenReview(item, e)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 rounded-xl text-xs font-semibold transition-all shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Vetting Review</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Procurement Vendor Review Queue</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Restricted to Procurement Officers for vendor vetting, risk assessment, contract verification, and approval.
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
          placeholder="Search vendor name, category, or contact..."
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
              <option value="Pending">Pending Vetting</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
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
        onRowClick={(item) => navigate(`/vendors/${item.id}`)}
        emptyTitle="No vendors pending review"
        emptyDescription="All third-party vendors have been reviewed."
      />

      {/* Review Modal */}
      <Modal
        isOpen={!!selectedVendor}
        onClose={() => setSelectedVendor(null)}
        title={`Procurement Review: ${selectedVendor?.vendorName}`}
        subtitle={`Category: ${selectedVendor?.vendorType} &bull; Contact: ${selectedVendor?.contactPerson}`}
        maxWidth="xl"
      >
        {selectedVendor && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 text-sm">{selectedVendor.vendorName}</span>
                <span className="text-cyan-400 font-semibold">{selectedVendor.vendorType}</span>
              </div>
              <p className="text-slate-300">
                <strong className="text-slate-400">Headquarters:</strong> {selectedVendor.address}
              </p>
              <p className="text-slate-300">
                <strong className="text-slate-400">Contact:</strong> {selectedVendor.contactPerson} ({selectedVendor.email} &bull; {selectedVendor.phone})
              </p>
              {selectedVendor.supportingDocument && (
                <div className="pt-2 border-t border-slate-800">
                  <a
                    href={fileService.getFileUrl(selectedVendor.supportingDocument)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Compliance Agreement ({selectedVendor.supportingDocument})</span>
                  </a>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Procurement Decision <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Approved', 'Under Review', 'Rejected', 'Suspended'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setReviewStatus(st)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      reviewStatus === st
                        ? st === 'Approved'
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30'
                          : st === 'Rejected'
                          ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30'
                          : st === 'Suspended'
                          ? 'bg-amber-600 text-white border-amber-500 shadow-lg shadow-amber-600/30'
                          : 'bg-cyan-600 text-white border-cyan-500 shadow-lg shadow-cyan-600/30'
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
                Procurement Vetting Remarks & Contract Conditions <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={procurementRemarks}
                onChange={(e) => setProcurementRemarks(e.target.value)}
                placeholder="Log financial solvency checks, insurance limits, SLA terms, master agreement numbers, or rejection rationale..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedVendor(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-600/30 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Record Procurement Decision'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
