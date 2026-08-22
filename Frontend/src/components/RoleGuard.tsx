import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  children,
  fallback,
}) => {
  const { user, hasRole } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isAllowed = hasRole(...allowedRoles);

  if (!isAllowed) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <Navigate to="/access-denied" replace />;
  }

  return <>{children}</>;
};
