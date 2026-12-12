'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services/authService';
import { orderService } from '@/services/orderService';
import { errorMessage } from '@/lib/client/api';
import type { LoginFormData, RegisterFormData, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  /** true until the first /auth/me round-trip completes */
  isLoading: boolean;
  error: string | null;
  login: (data: LoginFormData) => Promise<User>;
  register: (data: RegisterFormData) => Promise<User>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<User | null>;
  updateUserProfile: (data: Partial<User>) => Promise<User>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (data: { token: string; password: string; passwordConfirm: string }) => Promise<void>;
  resetError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      const res = await authService.getMe();
      setUser((res.data as User | null) ?? null);
      return (res.data as User | null) ?? null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUser();
  }, [fetchUser]);

  const run = useCallback(async <T,>(fn: () => Promise<T>, fallback: string) => {
    setError(null);
    try {
      return await fn();
    } catch (e) {
      const msg = errorMessage(e, fallback);
      setError(msg);
      throw msg;
    }
  }, []);

  const login = useCallback(
    (data: LoginFormData) =>
      run(async () => {
        const res = await authService.login(data);
        setUser(res.data.user);
        orderService.claimGuestOrders().catch(() => {});
        return res.data.user;
      }, 'Login failed'),
    [run]
  );

  const register = useCallback(
    (data: RegisterFormData) =>
      run(async () => {
        const res = await authService.register(data);
        setUser(res.data.user);
        orderService.claimGuestOrders().catch(() => {});
        return res.data.user;
      }, 'Registration failed'),
    [run]
  );

  const logout = useCallback(async () => {
    await authService.logout().catch(() => {});
    setUser(null);
  }, []);

  const updateUserProfile = useCallback(
    (data: Partial<User>) =>
      run(async () => {
        const res = await authService.updateProfile(data);
        setUser(res.data);
        return res.data;
      }, 'Failed to update profile'),
    [run]
  );

  const forgotPassword = useCallback(
    (email: string) => run(async () => void (await authService.forgotPassword(email)), 'Failed to send reset email'),
    [run]
  );

  const resetPassword = useCallback(
    (d: { token: string; password: string; passwordConfirm: string }) =>
      run(async () => {
        const res: any = await authService.resetPassword(d.token, d.password, d.passwordConfirm);
        if (res?.data?.user) setUser(res.data.user);
      }, 'Failed to reset password'),
    [run]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      error,
      login,
      register,
      logout,
      fetchUser,
      updateUserProfile,
      forgotPassword,
      resetPassword,
      resetError: () => setError(null),
    }),
    [user, isLoading, error, login, register, logout, fetchUser, updateUserProfile, forgotPassword, resetPassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
