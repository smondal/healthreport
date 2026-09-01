import { useState, useEffect } from 'react';

export function useLanguage(initialLanguage = 'english') {
  const [language, setLanguage] = useState(initialLanguage);
  const [changeCount, setChangeCount] = useState(0);

  useEffect(() => {
    // Check localStorage for language preference
    const storedLanguage = localStorage.getItem('language_preference');
    if (storedLanguage && storedLanguage !== language) {
      setLanguage(storedLanguage);
      setChangeCount(prev => prev + 1);
    }

    // Poll localStorage for changes
    const interval = setInterval(() => {
      const current = localStorage.getItem('language_preference');
      if (current && current !== language) {
        setLanguage(current);
        setChangeCount(prev => prev + 1);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [language]);

  return { language, changeCount };
}
