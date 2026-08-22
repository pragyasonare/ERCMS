import React from 'react';
import { AlertTriangle, AlertOctagon, ShieldAlert, Shield } from 'lucide-react';

interface SeverityBadgeProps {
  severity: string;
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, className = '' }) => {
  const normalized = severity?.toLowerCase() || 'medium';

  let config = {
    bg: 'bg-slate-800 text-slate-300 border-slate-700',
    icon: Shield,
  };

  switch (normalized) {
    case 'low':
      config = {
        bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        icon: Shield,
      };
      break;
    case 'medium':
      config = {
        bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        icon: AlertTriangle,
      };
      break;
    case 'high':
      config = {
        bg: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
        icon: AlertOctagon,
      };
      break;
    case 'critical':
      config = {
        bg: 'bg-rose-500/15 text-rose-400 border-rose-500/40 animate-pulse',
        icon: ShieldAlert,
      };
      break;
  }

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg} ${className}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{severity}</span>
    </span>
  );
};
