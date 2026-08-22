import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, PlusCircle, Edit, Filter, Trash2 } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { Vendor, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { VENDOR_TYPES } from '../../utils/constants';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const VendorListPage: React.FC = () => {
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
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);

  // Delete Confirm
  const [vendorToDelete, setVendorToDelete] = useState<Vendor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchVendors = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await vendorService.getAll({
        page,
        pageSize: 10,
        search,
        status: statusFilter,
        type: typeFilter,
      });
      setData(res);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, typeFilter]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const handleDelete = async () => {
    if (!vendorToDelete) return;
    setIsDeleting(true);
    try {
      await vendorService.delete(vendorToDelete.id);
      success(`Vendor "${vendorToDelete.vendorName}" removed.`, 'Vendor Deleted');
      setVendorToDelete(null);
      fetchVendors();
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to delete vendor.');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<Vendor>[] = [
    {
      header: 'Vendor Name',
      accessor: 'vendorName',
      render: (item) => (
        <div className="max-w-xs">
          <p className="font-bold text-slate-100 hover:text-emerald-400 transition-colors line-clamp-1">{item.vendorName}</p>
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.address}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'vendorType',
      render: (item) => (
        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
          {item.vendorType}
        </span>
      ),
    },
    {
      header: 'Contact Person & Email',
      accessor: 'contactPerson',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-200 text-xs">{item.contactPerson}</p>
          <p className="text-[11px] text-slate-400">{item.email} &bull; {item.phone}</p>
        </div>
      ),
    },
    {
      header: 'Vetting Status',
      accessor: 'status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Procurement Remarks',
      accessor: 'procurementRemarks',
      render: (item) => (
        <span className="text-xs text-slate-400 line-clamp-1 italic">
          {item.procurementRemarks || 'Awaiting Procurement review'}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (item) => (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/vendors/manage?edit=${item.id}`)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Edit Vendor"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setVendorToDelete(item)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors"
            title="Delete Vendor"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">Enterprise Vendor Catalog</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Vendor Manager directory for third-party suppliers, service providers, and status tracking.</p>
        </div>

        <button
          onClick={() => navigate('/vendors/manage')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Vendor</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search vendor name, contact person, or email..."
          className="flex-1 max-w-md"
        />

        <div className="flex flex-wrap items-center gap-2">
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
              <option value="Approved">Approved</option>
              <option value="Under Review">Under Review</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {VENDOR_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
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
        emptyTitle="No vendors found"
        emptyDescription="There are no vendors registered matching the filter criteria."
      />

      <ConfirmDialog
        isOpen={!!vendorToDelete}
        onClose={() => setVendorToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Vendor Record"
        message={`Are you sure you want to remove "${vendorToDelete?.vendorName}" from the organizational vendor catalog?`}
        confirmLabel="Delete Vendor"
        isDestructive
        isLoading={isDeleting}
      />
    </div>
  );
};
