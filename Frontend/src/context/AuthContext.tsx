import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DemoUser, UserProfile, UserRole } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  switchDemoRole: (demoUser: DemoUser) => Promise<void>;
  demoUsers: DemoUser[];
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [demoUsers, setDemoUsers] = useState<DemoUser[]>([]);

  // Load demo users roster
  const loadDemoUsers = useCallback(async () => {
    try {
      const users = await authService.getDemoUsers();
      setDemoUsers(users);
    } catch {
      // Ignore initial load error if offline
    }
  }, []);

  // Initialize session from localStorage
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('rcms_token');
      const storedUser = localStorage.getItem('rcms_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        try {
          // Verify with backend
          const freshUser = await authService.getMe();
          setUser(freshUser);
          localStorage.setItem('rcms_user', JSON.stringify(freshUser));
        } catch {
          // Token expired or invalid
          localStorage.removeItem('rcms_token');
          localStorage.removeItem('rcms_user');
          setToken(null);
          setUser(null);
        }
      }
      await loadDemoUsers();
      setIsLoading(false);
    };

    initAuth();
  }, [loadDemoUsers]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await authService.login(email, password);
      localStorage.setItem('rcms_token', response.token);
      localStorage.setItem('rcms_user', JSON.stringify(response.user));
      setToken(response.token);
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('rcms_token');
    localStorage.removeItem('rcms_user');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  const switchDemoRole = async (demoUser: DemoUser) => {
    await login(demoUser.email, demoUser.password);
  };

  const hasRole = (...roles: UserRole[]): boolean => {
    if (!user) return false;
    if (user.role === 'Admin') return true; // Admin has full access
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
        switchDemoRole,
        demoUsers,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
