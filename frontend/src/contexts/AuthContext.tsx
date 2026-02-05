'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi, setAccessToken, getAccessToken, clearAccessToken } from '@/lib/api';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Persist a lightweight cookie so Next.js middleware can detect auth state.
// This is NOT the secret — the refreshToken HttpOnly cookie is the credential.
function setMiddlewareCookie(value: string | null) {
  if (typeof document === 'undefined') return;
  if (value) {
    document.cookie = 'accessToken=' + encodeURIComponent(value) + '; path=/; SameSite=Lax';
  } else {
    document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      if (!getAccessToken()) {
        // No in-memory token — attempt a silent refresh via the HttpOnly cookie
        try {
          const refreshRes = await authApi.refresh();
          setAccessToken(refreshRes.data.accessToken);
          setMiddlewareCookie(refreshRes.data.accessToken);
        } catch {
          // No valid refresh cookie either — not authenticated
          setUser(null);
          return;
        }
      }

      const response = await authApi.getMe();
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to refresh user:', error);
      clearAccessToken();
      setMiddlewareCookie(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      await refreshUser();
      setIsLoading(false);
    };

    initAuth();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    const { user: userData, accessToken } = response.data;
    setAccessToken(accessToken);
    setMiddlewareCookie(accessToken);
    setUser(userData);
  };

  const register = async (email: string, username: string, password: string) => {
    const response = await authApi.register({ email, username, password });
    const { user: userData, accessToken } = response.data;
    setAccessToken(accessToken);
    setMiddlewareCookie(accessToken);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAccessToken();
      setMiddlewareCookie(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
