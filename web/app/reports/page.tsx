'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function ReportsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <nav className="bg-white dark:bg-slate-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            MedLens
          </Link>
          <div className="flex gap-4">
            <Link href="/dashboard" className="text-slate-600 dark:text-slate-400 hover:text-indigo-600">
              Dashboard
            </Link>
            <Link href="/profile" className="text-slate-600 dark:text-slate-400 hover:text-indigo-600">
              Profile
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Your Medical Reports</h1>
          <Link
            href="/reports/upload"
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
          >
            Upload New Report
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 text-center">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No Reports Yet</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Upload your first medical report to get started with AI analysis
          </p>
          <Link
            href="/reports/upload"
            className="inline-block px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
          >
            Upload Your First Report
          </Link>
        </div>
      </div>
    </div>
  );
}
