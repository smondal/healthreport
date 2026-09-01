import { useState, useCallback } from 'react';
import apiClient from './api';
import { useAuth } from './auth';

type Language = 'english' | 'hindi' | 'bengali';

export function useLanguagePreference() {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateLanguage = useCallback(
    async (language: Language): Promise<boolean> => {
      if (!token) {
        setError('Authentication required');
        return false;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await apiClient.patch('/language-preference', {
          language_preference: language,
        });

        // Store locally
        if (typeof window !== 'undefined') {
          localStorage.setItem('language_preference', language);
          // Dispatch event for other components
          window.dispatchEvent(new CustomEvent('languageChange', { detail: { language } }));
        }

        return true;
      } catch (err: any) {
        const errorMessage = err.error || 'Failed to update language preference';
        setError(errorMessage);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [token]
  );

  return {
    updateLanguage,
    isLoading,
    error,
  };
}
