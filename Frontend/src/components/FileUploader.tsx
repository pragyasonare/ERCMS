import React, { useState, useRef } from 'react';
import { Upload, FileText, Check, X, AlertCircle } from 'lucide-react';
import { fileService } from '../services/fileService';
import { useToast } from '../context/ToastContext';

interface FileUploaderProps {
  value?: string | null;
  onChange: (fileName: string | null) => void;
  label?: string;
  helperText?: string;
  accept?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  value,
  onChange,
  label = 'Supporting Document / Evidence',
  helperText = 'Upload PDF, PNG, JPG, or DOCX (max 15MB)',
  accept = '.pdf,.png,.jpg,.jpeg,.docx,.xlsx,.txt,.zip',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { success, error: toastError } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    try {
      const result = await fileService.upload(file);
      onChange(result.fileName);
      success(`Uploaded: ${result.originalName}`, 'File Attached');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to upload file. Please try again.';
      setUploadError(msg);
      toastError(msg, 'Upload Failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    onChange(null);
    setUploadError(null);
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold text-slate-300">{label}</label>}

      {value ? (
        <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-emerald-500/30 rounded-xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-200 truncate">{value}</p>
              <div className="flex items-center gap-1 text-[11px] text-emerald-400">
                <Check className="w-3 h-3" /> Attached & ready
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={fileService.getFileUrl(value)}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium px-2 py-1"
            >
              View
            </a>
            <button
              type="button"
              onClick={handleRemove}
              className="p-1 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
              title="Remove attachment"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
              isUploading
                ? 'border-indigo-500/60 bg-indigo-950/20'
                : 'border-slate-700/80 hover:border-indigo-500/60 hover:bg-slate-800/40 bg-slate-900/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="p-2.5 rounded-full bg-slate-800 text-indigo-400 shadow-inner">
                <Upload className={`w-5 h-5 ${isUploading ? 'animate-bounce' : ''}`} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">
                  {isUploading ? 'Uploading file...' : 'Click to upload supporting file'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{helperText}</p>
              </div>
            </div>
          </div>

          {uploadError && (
            <div className="flex items-center gap-1.5 text-xs text-rose-400 mt-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
