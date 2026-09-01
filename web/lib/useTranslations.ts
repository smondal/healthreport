import { useState, useEffect } from 'react';
import { translations } from './translations';

type LanguageCode = keyof typeof translations;

export function useTranslations() {
  const [language, setLanguage] = useState<LanguageCode>('english');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Load initial language preference
      const storedLanguage = localStorage.getItem('language_preference');
      if (storedLanguage && storedLanguage in translations) {
        setLanguage(storedLanguage as LanguageCode);
      }
      setIsLoaded(true);

      // Poll for language changes
      const interval = setInterval(() => {
        const current = localStorage.getItem('language_preference');
        if (current && current !== language && current in translations) {
          setLanguage(current as LanguageCode);
        }
      }, 100); // Check every 100ms for immediate updates

      return () => clearInterval(interval);
    }
  }, [language]);

  const t = (key: keyof typeof translations['english']): string => {
    return translations[language][key] || key;
  };

  return { t, language, isLoaded };
}
