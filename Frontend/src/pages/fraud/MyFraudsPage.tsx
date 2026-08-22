import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, PlusCircle, Filter } from 'lucide-react';
import { fraudService } from '../../services/fraudService';
import { FraudCase, PagedResult } from '../../types';
import { DataTable, Column } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { FRAUD_TYPES } from '../../utils/constants';

export const MyFraudsPage: React.FC = () => {
  const navigate = useNavigate();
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
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);

  const fetchFrauds = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fraudService.getMy({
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
    fetchFrauds();
  }, [fetchFrauds]);

  const columns: Column<FraudCase>[] = [
    {
      header: 'Case Subject',
      accessor: 'subject',
      render: (item) => (
        <div className="max-w-xs md:max-w-md">
          <p className="font-bold text-slate-100 hover:text-blue-400 transition-colors line-clamp-1">{item.subject}</p>
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.description}</p>
        </div>
      ),
    },
    {
      header: 'Fraud Type',
      accessor: 'fraudType',
      render: (item) => (
        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
          {item.fraudType}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Investigation Result',
      accessor: 'investigationResult',
      render: (item) => (
        <span className="text-xs text-slate-400 line-clamp-1 italic">
          {item.investigationResult || 'Investigation pending'}
        </span>
      ),
    },
    {
      header: 'Reported On',
      accessor: 'createdAt',
      render: (item) => <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-white">My Fraud Reports</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Track status and investigation findings of fraud reports filed by you.</p>
        </div>

        <button
          onClick={() => navigate('/fraud/raise')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Fraud</span>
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
          placeholder="Search my fraud cases..."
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
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Fraud Types</option>
              {FRAUD_TYPES.map((type) => (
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
        onRowClick={(item) => navigate(`/fraud/${item.id}`)}
        emptyTitle="No fraud cases filed"
        emptyDescription="You have not submitted any fraud reports."
      />
    </div>
  );
};
