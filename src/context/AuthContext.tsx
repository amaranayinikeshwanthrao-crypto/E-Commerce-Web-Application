import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, UserRole } from '../types';
import { api } from '../api/client';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAdmin: boolean;
  isLoading: boolean;
  demoAccounts: User[];
  login: (email: string) => Promise<boolean>;
  register: (name: string, email: string, role?: UserRole) => Promise<boolean>;
  logout: () => void;
  quickSwitchAccount: (targetRole: UserRole) => Promise<void>;
  refreshDemoAccounts: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_USER_KEY = 'store_current_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [demoAccounts, setDemoAccounts] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  const loadDemoAccounts = useCallback(async () => {
    try {
      const res = await api.getDemoAccounts();
      setDemoAccounts(res.users || []);
    } catch (err) {
      console.error('Failed to load demo accounts:', err);
    }
  }, []);

  useEffect(() => {
    async function initAuth() {
      setIsLoading(true);
      await loadDemoAccounts();

      try {
        const stored = localStorage.getItem(STORAGE_USER_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser(parsed);
        } else {
          // Default to the first customer demo user for instant smooth experience
          const defaultUser: User = {
            id: 'usr_customer_01',
            name: 'Alex Rivera',
            email: 'alex@example.com',
            role: 'user',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
            createdAt: new Date().toISOString()
          };
          setUser(defaultUser);
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(defaultUser));
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, [loadDemoAccounts]);

  const login = async (email: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await api.login(email);
      setUser(res.user);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(res.user));
      showToast('success', 'Welcome back!', `Logged in as ${res.user.name} (${res.user.role.toUpperCase()})`);
      return true;
    } catch (err: any) {
      showToast('error', 'Login Failed', err.message || 'Could not authenticate');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, role: UserRole = 'user'): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await api.register(name, email, role);
      setUser(res.user);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(res.user));
      await loadDemoAccounts();
      showToast('success', 'Account Created!', `Welcome to our store, ${res.user.name}`);
      return true;
    } catch (err: any) {
      showToast('error', 'Registration Failed', err.message || 'Could not register');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_USER_KEY);
    showToast('info', 'Logged out', 'You have been signed out.');
  };

  const quickSwitchAccount = async (targetRole: UserRole) => {
    const target = demoAccounts.find(u => u.role === targetRole);
    if (target) {
      setUser(target);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(target));
      showToast(
        'success',
        `Switched to ${targetRole === 'admin' ? 'Store Admin' : 'Customer'} Mode`,
        `Operating as ${target.name}`
      );
    } else {
      // Fallback
      if (targetRole === 'admin') {
        await login('admin@store.com');
      } else {
        await login('alex@example.com');
      }
    }
  };

  const role: UserRole = user?.role || 'user';
  const isAdmin = role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isLoading,
        demoAccounts,
        login,
        register,
        logout,
        quickSwitchAccount,
        refreshDemoAccounts: loadDemoAccounts
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
