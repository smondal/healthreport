import { useState, useEffect, useRef } from 'react';
import { translations } from './translations';

type LanguageCode = keyof typeof translations;

export function useTranslations() {
  const [language, setLanguage] = useState<LanguageCode>('english');
  const [isLoaded, setIsLoaded] = useState(false);
  const languageRef = useRef<LanguageCode>('english');

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Load initial language preference
      const storedLanguage = localStorage.getItem('language_preference');
      if (storedLanguage && storedLanguage in translations) {
        console.log('🌐 Loading stored language:', storedLanguage);
        setLanguage(storedLanguage as LanguageCode);
        languageRef.current = storedLanguage as LanguageCode;
      }
      setIsLoaded(true);

      // Poll for language changes
      const interval = setInterval(() => {
        const current = localStorage.getItem('language_preference');
        const previousLang = languageRef.current;
        if (current && current !== previousLang && current in translations) {
          console.log('🌐 Language changed in localStorage:', current, '(was:', previousLang, ')');
          setLanguage(current as LanguageCode);
          languageRef.current = current as LanguageCode;
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, []);

  const t = (key: keyof typeof translations['english']): string => {
    return translations[language][key] || key;
  };

  return { t, language, isLoaded };
}
