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
  isInitialized: boolean;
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
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('auth-store');
        console.log('Loading auth from localStorage:', stored ? 'found' : 'not found');

        if (stored) {
          const parsed = JSON.parse(stored);
          console.log('Parsed auth:', { user: parsed.user?.email, hasToken: !!parsed.token });

          if (parsed.user && parsed.token) {
            setUser(parsed.user);
            setToken(parsed.token);
            setRefreshToken(parsed.refreshToken || null);
          }
        }
      } catch (e) {
        console.error('Error loading auth from storage:', e);
        // Clear corrupted data
        localStorage.removeItem('auth-store');
      }

      setIsInitialized(true);
    }
  }, []);

  // Save to localStorage whenever auth state changes
  useEffect(() => {
    if (typeof window !== 'undefined' && isInitialized) {
      if (user && token) {
        console.log('Saving auth to localStorage:', user.email);
        localStorage.setItem(
          'auth-store',
          JSON.stringify({ user, token, refreshToken })
        );
      } else if (!user && !token) {
        console.log('Clearing auth from localStorage');
        localStorage.removeItem('auth-store');
      }
    }
  }, [user, token, refreshToken, isInitialized]);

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
    isInitialized,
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
