'use client';

import React from 'react';
import Link from 'next/link';
import { LogOut, Home, FileText, Users, User } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  title?: string;
  description?: string;
}

export default function Header({ title, description }: HeaderProps) {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        {/* Main Navigation Bar */}
        <div className="py-3 flex justify-between items-center">
          {/* Logo Section */}
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="h-10 w-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-all">
              <span className="text-white font-bold text-sm">HR</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent hover:from-indigo-700 hover:to-blue-700 transition">
              HealthReport
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Dashboard"
            >
              <Home className="h-4 w-4" />
              Dashboard
            </Link>

            <Link
              href="/reports"
              className="flex items-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Reports"
            >
              <FileText className="h-4 w-4" />
              Reports
            </Link>

            <Link
              href="/doctors"
              className="flex items-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Find Doctors"
            >
              <Users className="h-4 w-4" />
              Doctors
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Profile"
            >
              <User className="h-4 w-4" />
              Profile
            </Link>
          </div>

          {/* Right Side - Language & Logout */}
          <div className="flex items-center gap-3">
            <LanguageSelector />

            <button
              onClick={handleLogout}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button className="p-2 text-slate-600 dark:text-slate-400">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Optional Title & Description Section */}
        {(title || description) && (
          <div className="py-4 border-t border-slate-200 dark:border-slate-700">
            {title && (
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-1">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base">
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
