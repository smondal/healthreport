'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import Link from 'next/link';
import LanguageSelector from '@/app/components/LanguageSelector';
import { User } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const { t } = useTranslations();

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{t('medlens')}</h1>
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <Link
              href="/profile"
              className="flex items-center gap-2 px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition"
              title="Profile & Settings"
            >
              <User className="h-5 w-5" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold"
            >
              {t('logout')}
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            👋 {t('hello')}, {user?.name || 'User'}!
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2">{t('welcomeDashboard')}</p>
        </div>

        {/* Medical Disclaimer */}
        <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded">
          <p className="text-amber-800 dark:text-amber-300 text-sm">
            <strong>Medical Disclaimer:</strong> {t('medicalDisclaimer')}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('uploadReport')}</h3>
              <span className="text-3xl">📤</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {t('uploadReportDesc')}
            </p>
            <Link
              href="/reports/upload"
              className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
            >
              {t('uploadNow')}
            </Link>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('yourReports')}</h3>
              <span className="text-3xl">📋</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {t('viewAllReports')}
            </p>
            <Link
              href="/reports"
              className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
            >
              {t('yourReports')}
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="text-3xl mb-3">💰</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Health Timeline</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Track your health metrics over time and see trends
            </p>
            <Link href="/health-timeline" className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold mt-3 inline-block">
              View Timeline →
            </Link>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="text-3xl mb-3">🍎</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">{t('dietPlan')}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Get personalized diet recommendations based on your health
            </p>
            <Link href="/diet" className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold mt-3 inline-block">
              {t('viewDietPlan')} →
            </Link>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="text-3xl mb-3">👨‍⚕️</div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">{t('findDoctors')}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Find specialists based on your health condition and location
            </p>
            <Link href="/doctors" className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold mt-3 inline-block">
              {t('findDoctors')} →
            </Link>
          </div>
        </div>

        {/* User Info */}
        <div className="mt-8 bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">{t('profile')}</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Email</p>
              <p className="font-semibold text-slate-900 dark:text-white">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Role</p>
              <p className="font-semibold text-slate-900 dark:text-white capitalize">{user?.role}</p>
            </div>
          </div>
          <Link
            href="/profile"
            className="mt-4 inline-block px-4 py-2 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-lg font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
          >
            {t('edit')} {t('profile')}
          </Link>
        </div>
      </div>
    </div>
  );
}
