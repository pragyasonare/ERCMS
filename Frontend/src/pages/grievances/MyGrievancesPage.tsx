import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquareWarning, PlusCircle, Filter } from 'lucide-react';
import { grievanceService } from '../../services/grievanceService';
import { Grievance, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { GRIEVANCE_CATEGORIES } from '../../utils/constants';

export const MyGrievancesPage: React.FC = () => {
  const navigate = useNavigate();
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
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [page, setPage] = useState(1);

  const fetchGrievances = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await grievanceService.getMy({
        page,
        pageSize: 10,
        search,
        status: statusFilter,
        category: categoryFilter,
      });
      setData(res);
    } catch {
      // Error handled
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, categoryFilter]);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  const columns: Column<Grievance>[] = [
    {
      header: 'Subject',
      accessor: 'subject',
      render: (item) => (
        <div className="max-w-xs md:max-w-md">
          <p className="font-bold text-slate-100 hover:text-pink-400 transition-colors line-clamp-1">{item.subject}</p>
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.description}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (item) => (
        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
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
      header: 'HR Remarks',
      accessor: 'hrRemarks',
      render: (item) => (
        <span className="text-xs text-slate-400 italic line-clamp-1">
          {item.hrRemarks || 'Pending review'}
        </span>
      ),
    },
    {
      header: 'Date Submitted',
      accessor: 'createdAt',
      render: (item) => <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">My Grievances</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Track and follow up on all grievances submitted by your account.</p>
        </div>

        <button
          onClick={() => navigate('/grievances/raise')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-pink-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Raise Grievance</span>
        </button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by subject or description..."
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
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {GRIEVANCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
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
        emptyTitle="No grievances found"
        emptyDescription="You have not submitted any workplace grievances matching the filters."
      />
    </div>
  );
};
