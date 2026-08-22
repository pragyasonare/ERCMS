import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquareWarning,
  ShieldAlert,
  Flame,
  Scale,
  Building2,
  FileBarChart,
  PlusCircle,
  ListFilter,
  CheckSquare,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, hasRole } = useAuth();
  const location = useLocation();

  const isEmployee = user?.role === 'Employee';
  const isHR = user?.role === 'HR' || user?.role === 'Admin';
  const isCompliance = user?.role === 'Compliance Officer' || user?.role === 'Admin';
  const isSafety = user?.role === 'Safety Officer' || user?.role === 'Admin';
  const isVendorManager = user?.role === 'Vendor Manager' || user?.role === 'Admin';
  const isProcurement = user?.role === 'Procurement Officer' || user?.role === 'Admin';

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
      isActive
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
    }`;

  const subNavItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
      isActive
        ? 'text-indigo-400 bg-indigo-950/50 font-semibold'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
    }`;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-950 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800 lg:hidden">
          <span className="text-sm font-extrabold text-white">NAVIGATION MENU</span>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-6">
          {/* Main Dashboard */}
          <div>
            <NavLink to="/dashboard" className={navItemClass} onClick={() => onClose()}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Main Dashboard</span>
            </NavLink>
          </div>

          {/* Module 1: Grievance */}
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <MessageSquareWarning className="w-3.5 h-3.5 text-pink-400" />
              <span>Grievances</span>
            </div>
            <div className="pl-2 space-y-0.5 pt-1">
              <NavLink to="/grievances" end className={subNavItemClass} onClick={() => onClose()}>
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/grievances/raise" className={subNavItemClass} onClick={() => onClose()}>
                <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Raise Grievance</span>
              </NavLink>
              <NavLink to="/grievances/my" className={subNavItemClass} onClick={() => onClose()}>
                <ListFilter className="w-3.5 h-3.5 text-indigo-400" />
                <span>My Grievances</span>
              </NavLink>
              {isHR && (
                <NavLink to="/grievances/review" className={subNavItemClass} onClick={() => onClose()}>
                  <CheckSquare className="w-3.5 h-3.5 text-pink-400" />
                  <span>HR Review</span>
                </NavLink>
              )}
            </div>
          </div>

          {/* Module 2: Fraud */}
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
              <span>Fraud Management</span>
            </div>
            <div className="pl-2 space-y-0.5 pt-1">
              <NavLink to="/fraud" end className={subNavItemClass} onClick={() => onClose()}>
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/fraud/raise" className={subNavItemClass} onClick={() => onClose()}>
                <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Raise Fraud Case</span>
              </NavLink>
              <NavLink to="/fraud/my" className={subNavItemClass} onClick={() => onClose()}>
                <ListFilter className="w-3.5 h-3.5 text-indigo-400" />
                <span>My Fraud Reports</span>
              </NavLink>
              {isCompliance && (
                <NavLink to="/fraud/review" className={subNavItemClass} onClick={() => onClose()}>
                  <CheckSquare className="w-3.5 h-3.5 text-blue-400" />
                  <span>Fraud Review</span>
                </NavLink>
              )}
            </div>
          </div>

          {/* Module 3: Incidents */}
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Workplace Incidents</span>
            </div>
            <div className="pl-2 space-y-0.5 pt-1">
              <NavLink to="/incidents" end className={subNavItemClass} onClick={() => onClose()}>
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/incidents/raise" className={subNavItemClass} onClick={() => onClose()}>
                <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Raise Incident</span>
              </NavLink>
              <NavLink to="/incidents/my" className={subNavItemClass} onClick={() => onClose()}>
                <ListFilter className="w-3.5 h-3.5 text-indigo-400" />
                <span>My Incidents</span>
              </NavLink>
              {isSafety && (
                <NavLink to="/incidents/review" className={subNavItemClass} onClick={() => onClose()}>
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>Safety Review</span>
                </NavLink>
              )}
            </div>
          </div>

          {/* Module 4: Conflict of Interest */}
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Scale className="w-3.5 h-3.5 text-purple-400" />
              <span>Conflict of Interest</span>
            </div>
            <div className="pl-2 space-y-0.5 pt-1">
              <NavLink to="/conflicts" end className={subNavItemClass} onClick={() => onClose()}>
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/conflicts/raise" className={subNavItemClass} onClick={() => onClose()}>
                <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Raise Declaration</span>
              </NavLink>
              <NavLink to="/conflicts/my" className={subNavItemClass} onClick={() => onClose()}>
                <ListFilter className="w-3.5 h-3.5 text-indigo-400" />
                <span>My Declarations</span>
              </NavLink>
              {isCompliance && (
                <NavLink to="/conflicts/review" className={subNavItemClass} onClick={() => onClose()}>
                  <CheckSquare className="w-3.5 h-3.5 text-purple-400" />
                  <span>Conflict Review</span>
                </NavLink>
              )}
            </div>
          </div>

          {/* Module 5: Vendors (Vendor Manager, Procurement, Admin) */}
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Vendors</span>
            </div>
            <div className="pl-2 space-y-0.5 pt-1">
              {isVendorManager && (
                <>
                  <NavLink to="/vendors/manage" className={subNavItemClass} onClick={() => onClose()}>
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Vendor Management</span>
                  </NavLink>
                  <NavLink to="/vendors/list" className={subNavItemClass} onClick={() => onClose()}>
                    <ListFilter className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Vendor List</span>
                  </NavLink>
                </>
              )}
              {isProcurement && (
                <NavLink to="/vendors/review" className={subNavItemClass} onClick={() => onClose()}>
                  <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Procurement Review</span>
                </NavLink>
              )}
              {!isVendorManager && !isProcurement && (
                <span className="block px-3 py-1.5 text-[11px] text-slate-500 italic">
                  Restricted (Vendor / Procurement Role required)
                </span>
              )}
            </div>
          </div>

          {/* Reports */}
          <div className="pt-2 border-t border-slate-800/80">
            <NavLink to="/reports" className={navItemClass} onClick={() => onClose()}>
              <FileBarChart className="w-4 h-4" />
              <span>Compliance Reports</span>
            </NavLink>
          </div>
        </nav>

        {/* User Footer Card */}
        {user && (
          <div className="p-4 border-t border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                {user.fullName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">{user.fullName}</p>
                <p className="text-[10px] text-indigo-400 font-semibold truncate">{user.role}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
