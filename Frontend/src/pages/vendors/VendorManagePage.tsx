import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, Save, ArrowLeft } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { useToast } from '../../context/ToastContext';
import { VENDOR_TYPES } from '../../utils/constants';
import { FileUploader } from '../../components/FileUploader';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const VendorManagePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { success, error: toastError } = useToast();

  const [vendorName, setVendorName] = useState('');
  const [vendorType, setVendorType] = useState(VENDOR_TYPES[0]);
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [supportingDocument, setSupportingDocument] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editId) {
      const loadVendor = async () => {
        setIsLoading(true);
        try {
          const v = await vendorService.getById(Number(editId));
          setVendorName(v.vendorName);
          setVendorType(v.vendorType);
          setContactPerson(v.contactPerson);
          setEmail(v.email);
          setPhone(v.phone);
          setAddress(v.address);
          setSupportingDocument(v.supportingDocument || null);
        } catch {
          toastError('Failed to load vendor profile for editing.');
          navigate('/vendors/list');
        } finally {
          setIsLoading(false);
        }
      };
      loadVendor();
    }
  }, [editId, navigate, toastError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim() || !contactPerson.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      toastError('Please fill in all mandatory vendor details.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editId) {
        await vendorService.update(Number(editId), {
          vendorName: vendorName.trim(),
          vendorType,
          contactPerson: contactPerson.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          supportingDocument,
        });
        success(`Vendor "${vendorName}" has been updated.`, 'Vendor Profile Saved');
      } else {
        await vendorService.create({
          vendorName: vendorName.trim(),
          vendorType,
          contactPerson: contactPerson.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          supportingDocument,
        });
        success(`Vendor "${vendorName}" created and queued for Procurement review.`, 'Vendor Registered');
      }
      navigate('/vendors/list');
    } catch (err: any) {
      toastError(err.response?.data?.message || 'Failed to save vendor details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading vendor profile..." className="py-20" />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/vendors/list')}
        className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Vendor Directory</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              {editId ? 'Edit Vendor Information' : 'Register New Enterprise Vendor'}
            </h1>
            <p className="text-xs text-slate-400">
              Vendor Management Workspace &bull; All entries are submitted for formal Procurement review and compliance vetting.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Vendor / Corporate Entity Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="e.g. Nexus Cyber Solutions Inc."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Vendor Category / Industry <span className="text-rose-400">*</span>
              </label>
              <select
                value={vendorType}
                onChange={(e) => setVendorType(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              >
                {VENDOR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Primary Contact Person <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g. Alexander Moore"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Corporate Email <span className="text-rose-400">*</span>
              </label>
              <input
                type="email"
                required
                maxLength={150}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@nexuscyber.io"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Telephone Contact <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={50}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Official Headquarters Address <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full street address, suite, city, state, postal code, country..."
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
            />
          </div>

          <div>
            <FileUploader
              value={supportingDocument}
              onChange={setSupportingDocument}
              label="Certifications / Master Agreement / SOC2 Documents (Optional)"
              helperText="Upload vendor compliance certifications, tax certificates, or insurance (PDF, ZIP)"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => navigate('/vendors/list')}
              className="px-5 py-2.5 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : editId ? 'Update Vendor' : 'Register Vendor'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
