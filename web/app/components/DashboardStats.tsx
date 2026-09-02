'use client';

import { useEffect, useState } from 'react';
import { FileText, Stethoscope, CheckCircle } from 'lucide-react';

interface DashboardStatsData {
  reports_count: number;
  available_doctors: number;
  health_status: string;
}

interface DashboardStatsProps {
  onFindDoctorsClick?: () => void;
}

export function DashboardStats({ onFindDoctorsClick }: DashboardStatsProps) {
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/v1/dashboard/stats');

        if (!response.ok) {
          throw new Error('Failed to fetch dashboard stats');
        }

        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError('Failed to load dashboard stats');
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <>
      {/* Sticky Header with Stats */}
      <div className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {loading ? (
            <div data-testid="stats-skeleton" className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Skeleton loaders */}
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-slate-200 dark:bg-slate-700 rounded-lg h-24 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="text-center text-red-600 dark:text-red-400">
              {error}
            </div>
          ) : stats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Medical Reports Card */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r-lg p-4">
                <div className="flex items-start gap-3">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      Medical Reports
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {stats.reports_count}
                    </p>
                  </div>
                </div>
              </div>

              {/* Available Doctors Card */}
              <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-r-lg p-4">
                <div className="flex items-start gap-3">
                  <Stethoscope className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      Available Doctors
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {stats.available_doctors}
                    </p>
                  </div>
                </div>
              </div>

              {/* Health Profile Card */}
              <div className="bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-500 rounded-r-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      Health Profile
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {stats.health_status}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Find Doctors Button - Mobile Only */}
      <button
        onClick={() => onFindDoctorsClick?.()}
        aria-label="Find Doctors"
        className="hidden md:hidden fixed bottom-6 right-6 bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-lg z-50 transition-colors duration-200"
      >
        <Stethoscope className="w-6 h-6" />
      </button>
    </>
  );
}
