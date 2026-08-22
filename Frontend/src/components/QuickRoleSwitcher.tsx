import React, { useState } from 'react';
import { Users, ChevronDown, Check, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DemoUser } from '../types';
import { ROLE_BADGE_COLORS } from '../utils/constants';
import { useToast } from '../context/ToastContext';

export const QuickRoleSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, demoUsers, switchDemoRole } = useAuth();
  const { success } = useToast();

  const handleSelectRole = async (demoUser: DemoUser) => {
    setIsOpen(false);
    if (user?.email === demoUser.email) return;

    try {
      await switchDemoRole(demoUser);
      success(`Switched role to ${demoUser.role} (${demoUser.fullName})`, 'Role Changed');
    } catch {
      // Handled in auth
    }
  };

  if (!user || demoUsers.length === 0) return null;

  const currentRoleStyle = ROLE_BADGE_COLORS[user.role] || ROLE_BADGE_COLORS.Employee;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-inner transition-all hover:scale-105 ${currentRoleStyle.bg} ${currentRoleStyle.text} ${currentRoleStyle.border}`}
        title="Quickly switch demo persona"
      >
        <Shield className="w-3.5 h-3.5" />
        <span>{user.role}</span>
        <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-2 overflow-hidden animate-scale-up">
            <div className="px-3 py-2 border-b border-slate-800 mb-1">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Switch Demo Persona</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Click to instantly test specific role workflows</p>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1">
              {demoUsers.map((demo) => {
                const isCurrent = user.email === demo.email;
                const badge = ROLE_BADGE_COLORS[demo.role];

                return (
                  <button
                    key={demo.email}
                    onClick={() => handleSelectRole(demo)}
                    className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-left transition-colors ${
                      isCurrent ? 'bg-indigo-950/60 border border-indigo-700/40' : 'hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isCurrent ? (
                        <div className="p-1 bg-indigo-600 rounded-full text-white">
                          <Check className="w-3 h-3" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-700 bg-slate-800" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-200 truncate">{demo.fullName}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded border ${badge.bg} ${badge.text} ${badge.border}`}>
                          {demo.role}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">{demo.department}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
