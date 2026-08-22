import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldX, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AccessDeniedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [countdown, setCountdown] = useState(6);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/dashboard', { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6">
      <div className="p-5 rounded-3xl bg-rose-950/40 border border-rose-800/60 text-rose-400 mb-6 shadow-2xl shadow-rose-950/50 animate-pulse">
        <ShieldX className="w-16 h-16" />
      </div>

      <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-full uppercase tracking-wider mb-3">
        HTTP 403 Forbidden
      </span>

      <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
        Access Denied
      </h1>

      <p className="text-sm text-slate-400 max-w-md mb-2 leading-relaxed">
        You are not authorized to access this page or perform this review action.
      </p>

      {user && (
        <p className="text-xs text-slate-500 mb-6">
          Your current role is <strong className="text-slate-300">{user.role}</strong> ({user.department}).
        </p>
      )}

      <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-400 mb-6">
        Redirecting to dashboard in <span className="font-bold text-indigo-400">{countdown}</span> seconds...
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go Back</span>
        </button>

        <button
          onClick={() => navigate('/dashboard', { replace: true })}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
        >
          <Home className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    </div>
  );
};
