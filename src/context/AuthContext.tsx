'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

export interface UserProfile {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: 'CUSTOMER' | 'ADMIN';
  gender?: 'male' | 'female' | 'other';
  birthdate?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // The server-side HttpOnly session cookie is the source of truth.
  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(async (response) => (response.ok ? (await response.json()).user : null))
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string, rememberMe = true): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      if (!email || !password) {
        return { success: false, error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' };
      }

      if (password.length < 8) {
        return { success: false, error: 'كلمة المرور يجب ألا تقل عن 8 أحرف' };
      }

      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email, password, rememberMe }) });
      const data = await response.json();
      if (!response.ok) return { success: false, error: data.error || 'تعذر تسجيل الدخول' };
      const authenticatedUser = data.user as UserProfile;
      setUser(authenticatedUser);

      showToast(`مرحباً بعودتك، ${authenticatedUser.name}!`, 'success');
      return { success: true };
    } catch {
      const errorMsg = 'تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً';
      showToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      if (!name.trim()) {
        return { success: false, error: 'يرجى إدخال الاسم الكامل' };
      }
      if (!email || !email.includes('@')) {
        return { success: false, error: 'يرجى إدخال بريد إلكتروني صالح' };
      }
      if (!password || password.length < 8) {
        return { success: false, error: 'كلمة المرور يجب أن تتكون من 8 خانات على الأقل' };
      }

      const response = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ name, email, password, phone }) });
      const data = await response.json();
      if (!response.ok) return { success: false, error: data.error || 'تعذر إنشاء الحساب' };
      const newUser = data.user as UserProfile;
      setUser(newUser);

      showToast(`تم إنشاء حسابك بنجاح! أهلاً بك في راقِي، ${newUser.name}`, 'success');
      return { success: true };
    } catch {
      const errorMsg = 'حدث خطأ أثناء إنشاء الحساب';
      showToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    showToast('تم تسجيل الخروج بنجاح. نراك قريباً!', 'info');
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<boolean> => {
    if (!user) return false;
    const updated = { ...user, ...data };
    setUser(updated);
    showToast('تم حفظ وتحديث بيانات الملف الشخصي بنجاح', 'success');
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
