'use client';

import React from 'react';
import Link from 'next/link';
import { LogOut, Home, FileText, Users, User, Menu, X } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface HeaderProps {
  title?: string;
  description?: string;
}

export default function Header({ title, description }: HeaderProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/reports', label: 'Reports', icon: FileText },
    { href: '/family', label: 'Family', icon: Users },
    { href: '/doctors', label: 'Doctors', icon: Users },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Main Header */}
      <nav className="sticky top-0 z-50 bg-gradient-to-r from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="py-4 flex justify-between items-center">
            {/* Logo Section */}
            <Link href="/dashboard" className="flex items-center gap-3 group flex-shrink-0">
              <div className="h-12 w-12 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 rounded-xl flex items-center justify-center group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                <span className="text-white font-bold text-lg">HR</span>
              </div>
              <div className="hidden sm:block">
                <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent group-hover:from-indigo-700 group-hover:via-blue-700 group-hover:to-cyan-700 transition">
                  HealthReport
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Medical Intelligence</p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 px-4 py-2.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-all duration-200 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border border-transparent hover:border-indigo-200 dark:hover:border-indigo-800"
                  >
                    <Icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2 sm:gap-4">
              <LanguageSelector />

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="p-2.5 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 rounded-lg border border-transparent hover:border-red-200 dark:hover:border-red-800"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition rounded-lg"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-slate-200 dark:border-slate-700 py-4 space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 w-full px-4 py-3 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-all rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                  >
                    <Icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Page Title Section */}
          {(title || description) && (
            <div className="py-6 border-t border-slate-200/50 dark:border-slate-700/50">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  {title && (
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-900 dark:from-white dark:via-indigo-200 dark:to-blue-200 bg-clip-text text-transparent mb-2">
                      {title}
                    </h1>
                  )}
                  {description && (
                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium">
                      {description}
                    </p>
                  )}
                </div>
                {/* Decorative accent */}
                <div className="hidden md:block flex-shrink-0">
                  <div className="h-16 w-1 bg-gradient-to-b from-indigo-600 to-blue-600 rounded-full opacity-40"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
