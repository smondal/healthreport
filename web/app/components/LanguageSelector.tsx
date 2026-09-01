'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface LanguageSelectorProps {
  currentLanguage?: string;
}

const LANGUAGES = [
  { code: 'english', label: 'English', flag: '🇬🇧' },
  { code: 'hindi', label: 'हिंदी (Hindi)', flag: '🇮🇳' },
  { code: 'bengali', label: 'বाংলা (Bengali)', flag: '🇧🇩' },
];

export default function LanguageSelector({ currentLanguage = 'english' }: LanguageSelectorProps) {
  const { token } = useAuth();
  const router = useRouter();
  const [language, setLanguage] = useState(currentLanguage);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedLanguage = localStorage.getItem('language_preference');
      if (storedLanguage) {
        setLanguage(storedLanguage);
      }
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const updateLanguage = async (newLanguage: string) => {
    if (newLanguage === language) {
      setIsOpen(false);
      return;
    }

    if (!token) {
      alert('Authentication required. Please log in again.');
      return;
    }

    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

      const response = await fetch(`${apiUrl}/api/v1/language-preference`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ language_preference: newLanguage }),
      });

      if (response.ok) {
        setLanguage(newLanguage);
        localStorage.setItem('language_preference', newLanguage);
        setIsOpen(false);
      } else {
        const error = await response.json();
        alert(`Failed to update language: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      alert('Error updating language preference');
    } finally {
      setLoading(false);
    }
  };

  const currentLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
        title="Change language"
      >
        <Globe className="h-4 w-4" />
        <span className="text-sm hidden sm:inline">{currentLang.flag} {currentLang.label.split('(')[0].trim()}</span>
        <span className="text-sm sm:hidden">{currentLang.flag}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg z-50 border border-slate-200">
          <div className="py-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => updateLanguage(lang.code)}
                disabled={loading}
                className={`w-full text-left px-4 py-3 flex items-center gap-3 transition ${
                  language === lang.code
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-700 hover:bg-slate-50'
                } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className="text-xl">{lang.flag}</span>
                <span className="font-medium">{lang.label}</span>
                {language === lang.code && <span className="ml-auto font-bold">✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
