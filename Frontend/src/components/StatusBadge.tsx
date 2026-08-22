import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertCircle, Eye, MinusCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', size = 'md' }) => {
  const normalized = status?.toLowerCase() || '';

  let config = {
    bg: 'bg-slate-800 text-slate-300 border-slate-700',
    icon: Clock,
  };

  if (normalized === 'pending') {
    config = {
      bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      icon: Clock,
    };
  } else if (normalized === 'in progress' || normalized === 'under review') {
    config = {
      bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      icon: Eye,
    };
  } else if (normalized === 'resolved' || normalized === 'approved' || normalized === 'active') {
    config = {
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      icon: CheckCircle2,
    };
  } else if (normalized === 'rejected' || normalized === 'suspended' || normalized === 'inactive') {
    config = {
      bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      icon: XCircle,
    };
  } else if (normalized === 'critical' || normalized === 'high') {
    config = {
      bg: 'bg-red-500/10 text-red-400 border-red-500/30',
      icon: AlertCircle,
    };
  }

  const Icon = config.icon;
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${padding} ${config.bg} ${className}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{status || 'Unknown'}</span>
    </span>
  );
};
