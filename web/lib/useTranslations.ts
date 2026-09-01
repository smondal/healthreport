import { useState, useEffect, useRef } from 'react';
import { translations } from './translations';

type LanguageCode = keyof typeof translations;

export function useTranslations() {
  const [language, setLanguage] = useState<LanguageCode>('english');
  const [isLoaded, setIsLoaded] = useState(false);
  const languageRef = useRef<LanguageCode>('english');

  useEffect(() => {
    console.log('🌐 [useTranslations] language state changed to:', language);
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log('🌐 [useTranslations] Component mounted, setting up polling...');

      // Load initial language preference
      const storedLanguage = localStorage.getItem('language_preference');
      console.log('🌐 [useTranslations] Initial localStorage value:', storedLanguage);

      if (storedLanguage && storedLanguage in translations) {
        console.log('🌐 [useTranslations] Setting language to:', storedLanguage);
        setLanguage(storedLanguage as LanguageCode);
        languageRef.current = storedLanguage as LanguageCode;
      }
      setIsLoaded(true);

      // Poll for language changes
      const interval = setInterval(() => {
        const current = localStorage.getItem('language_preference');
        const previousLang = languageRef.current;

        if (current) {
          console.log('🌐 [Poll] Current localStorage:', current, '| Ref:', previousLang, '| Match:', current === previousLang);
        }

        if (current && current !== previousLang && current in translations) {
          console.log('🌐 [Poll] CHANGE DETECTED! Updating to:', current);
          setLanguage(current as LanguageCode);
          languageRef.current = current as LanguageCode;
        }
      }, 500); // Slower polling to see logs

      return () => clearInterval(interval);
    }
  }, []);

  const t = (key: keyof typeof translations['english']): string => {
    const result = translations[language][key] || key;
    return result;
  };

  return { t, language, isLoaded };
}
