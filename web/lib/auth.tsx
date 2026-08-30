'use client';

import React, { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import apiClient from './api';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'support';
  created_at: string;
  last_sign_in_at?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signup: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('auth-store');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setUser(parsed.user);
          setToken(parsed.token);
          setRefreshToken(parsed.refreshToken);
        } catch (e) {
          // Ignore parse errors
        }
      }
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        'auth-store',
        JSON.stringify({ user, token, refreshToken })
      );
    }
  }, [user, token, refreshToken]);

  const signup = useCallback(
    async (email: string, password: string, name: string) => {
      setIsLoading(true);
      try {
        const response = await apiClient.post('/auth/signup', {
          user: {
            email,
            password,
            password_confirmation: password,
            name,
          },
        });

        const { user: userData, token: newToken, refresh_token } = response;
        setUser(userData);
        setToken(newToken);
        setRefreshToken(refresh_token);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post('/auth/login', {
        auth: { email, password },
      });

      const { user: userData, token: newToken, refresh_token } = response;
      setUser(userData);
      setToken(newToken);
      setRefreshToken(refresh_token);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-store');
    }
  }, []);

  const value: AuthContextType = {
    user,
    token,
    refreshToken,
    isLoading,
    isAuthenticated: !!user && !!token,
    signup,
    login,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
