'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';

interface Report {
  id: string;
  filename: string;
  uploaded_at: string;
  status: string;
  findings_count: number;
}

export default function ReportsPage() {
  const { t } = useTranslations();
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (!token) return;

    const fetchReports = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch reports');

        const data = await response.json();
        setReports(data || []);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load reports');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [token]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'processing':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      default:
        return 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-400';
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <nav className="bg-white dark:bg-slate-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {t('medlens')}
          </Link>
          <div className="flex gap-4">
            <Link href="/dashboard" className="text-slate-600 dark:text-slate-400 hover:text-indigo-600">
              Dashboard
            </Link>
            <Link href="/profile" className="text-slate-600 dark:text-slate-400 hover:text-indigo-600">
              {t('profile')}
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('yourReports')}</h1>
          <Link
            href="/reports/upload"
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition"
          >
            + {t('uploadNow')}
          </Link>
        </div>

        {/* Error state */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 text-center">
            <div className="text-4xl mb-4 animate-spin">⏳</div>
            <p className="text-slate-600 dark:text-slate-400">{t('loading')}</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && reports.length === 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 text-center">
            <div className="text-5xl mb-4">📋</div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('noReportsYet')}</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Upload your first medical report to get started with AI analysis
            </p>
            <Link
              href="/reports/upload"
              className="inline-block px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition"
            >
              {t('uploadNow')}
            </Link>
          </div>
        )}

        {/* Reports list */}
        {!loading && reports.length > 0 && (
          <div className="space-y-4">
            {reports.map(report => (
              <div key={report.id} className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {report.filename}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                      Uploaded on {formatDate(report.uploaded_at)}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadge(report.status)}`}>
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </span>
                      {report.findings_count > 0 && (
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          {report.findings_count} findings
                        </span>
                      )}
                    </div>
                  </div>
                  {report.status === 'completed' && (
                    <Link
                      href={`/reports/${report.id}`}
                      className="ml-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition"
                    >
                      {t('reportAnalysis')}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
