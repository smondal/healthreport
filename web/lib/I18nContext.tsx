'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations } from './translations';

type LanguageCode = keyof typeof translations;

interface I18nContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: keyof typeof translations['english']) => string;
  isLoaded: boolean;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('english');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load saved language preference from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('language_preference');
      if (saved && saved in translations) {
        setLanguageState(saved as LanguageCode);
      }
      setIsLoaded(true);
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    if (lang in translations) {
      setLanguageState(lang);
      localStorage.setItem('language_preference', lang);
      // Dispatch custom event for any components not using context
      window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: lang } }));
    }
  };

  const t = (key: keyof typeof translations['english']): string => {
    return translations[language][key] || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, isLoaded }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}
