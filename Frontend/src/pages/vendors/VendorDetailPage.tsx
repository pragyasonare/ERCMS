import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, ArrowLeft, Mail, Phone, MapPin, Calendar, FileText, CheckCircle2, UserCheck, Edit } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { Vendor } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorState } from '../../components/ErrorState';
import { formatDate } from '../../utils/formatters';
import { fileService } from '../../services/fileService';
import { useAuth } from '../../context/AuthContext';

export const VendorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canEdit = hasRole('Vendor Manager', 'Admin');

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await vendorService.getById(Number(id));
        setVendor(res);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load vendor profile.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (isLoading) {
    return <LoadingSpinner text="Retrieving vendor dossier..." className="py-20" />;
  }

  if (error || !vendor) {
    return <ErrorState message={error || 'Vendor not found.'} onRetry={() => navigate('/vendors/list')} />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/vendors/list')}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Vendor Catalog</span>
        </button>

        {canEdit && (
          <button
            onClick={() => navigate(`/vendors/manage?edit=${vendor.id}`)}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-emerald-400 font-bold">VENDOR ID #{vendor.id}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
                {vendor.vendorType}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">{vendor.vendorName}</h1>
          </div>
          <StatusBadge status={vendor.status} size="md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-emerald-400">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Contact & Email</span>
              <span className="font-bold text-slate-200">{vendor.contactPerson}</span>
              <span className="text-slate-400 block text-[11px]">{vendor.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-cyan-400">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Telephone</span>
              <span className="font-bold text-slate-200">{vendor.phone}</span>
              <span className="text-slate-400 block text-[11px]">Direct Line</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-purple-400">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 block">Procurement Officer</span>
              <span className="font-bold text-slate-200">{vendor.reviewedByName || 'Pending Review'}</span>
              <span className="text-slate-400 block text-[11px]">Vetting Office</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Headquarters Address</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-sm text-slate-200 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>{vendor.address}</span>
          </div>
        </div>

        {vendor.supportingDocument && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Compliance & Master Contract Files</h3>
            <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-200">{vendor.supportingDocument}</span>
              </div>
              <a
                href={fileService.getFileUrl(vendor.supportingDocument)}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-xl text-xs font-bold transition-all"
              >
                Download Document
              </a>
            </div>
          </div>
        )}

        <div className="space-y-2 pt-2 border-t border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Procurement Vetting & Compliance Remarks</h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
            {vendor.procurementRemarks ? (
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{vendor.procurementRemarks}</p>
            ) : (
              <p className="text-xs text-slate-500 italic">No procurement remarks recorded. Vendor is awaiting initial onboarding review.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
