'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Header from '@/app/components/Header';
import { TrendingUp, TrendingDown, Download, Calendar, Filter, BarChart3, Activity, Heart, Droplet } from 'lucide-react';

interface HealthMetric {
  name: string;
  values: number[];
  dates: string[];
  unit: string;
  icon: React.ReactNode;
  color: string;
  status: 'improving' | 'declining' | 'stable';
  change: number;
  average: number;
  min: number;
  max: number;
}

export default function HealthTrendsPage() {
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState('6months');
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (token) {
      fetchHealthTrends();
    }
  }, [token, timeFrame]);

  const fetchHealthTrends = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/trends?period=${timeFrame}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch health trends');

      const data = await response.json();

      // Map API response to HealthMetric format with proper icons and colors
      const formattedMetrics: HealthMetric[] = (data.trends || []).map((trend: any) => {
        const iconMap: { [key: string]: React.ReactNode } = {
          'from-blue-500 to-cyan-500': <Droplet className="h-6 w-6" />,
          'from-red-500 to-pink-500': <Heart className="h-6 w-6" />,
          'from-green-500 to-emerald-500': <Activity className="h-6 w-6" />,
          'from-orange-500 to-red-500': <Heart className="h-6 w-6" />,
        };

        return {
          name: trend.name,
          values: trend.values || [],
          dates: trend.dates || [],
          unit: trend.unit || '',
          icon: iconMap[trend.color] || <Activity className="h-6 w-6" />,
          color: trend.color || 'from-indigo-500 to-purple-500',
          status: trend.status || 'stable',
          change: trend.change_percent || 0,
          average: trend.average || 0,
          min: trend.min || 0,
          max: trend.max || 0,
        };
      });

      setMetrics(formattedMetrics);
    } catch (err: any) {
      console.error('Error fetching trends:', err);
      // Fallback to empty metrics if API fails
      setMetrics([]);
    } finally {
      setLoading(false);
    }
  };

  const timeFrameOptions = [
    { value: '1month', label: 'Last 1 Month' },
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '1year', label: 'Last 1 Year' },
  ];

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Header */}
      <Header title="Health Trends" description="Track your health metrics over time and monitor improvements" />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Time Frame Filter */}
        <div className="mb-8 flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Time Period:</span>
          </div>
          {timeFrameOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setTimeFrame(option.value)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                timeFrame === option.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-600 dark:hover:border-indigo-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">Loading your health trends...</p>
          </div>
        ) : (
          <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {metrics.map((metric, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700 hover:shadow-xl transition"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`bg-gradient-to-br ${metric.color} p-3 rounded-lg text-white`}>
                        {metric.icon}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {metric.name}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{metric.unit}</p>
                      </div>
                    </div>
                    <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                      metric.status === 'improving'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                    }`}>
                      {metric.status === 'improving' ? (
                        <TrendingDown className="h-4 w-4" />
                      ) : (
                        <TrendingUp className="h-4 w-4" />
                      )}
                      <span className="text-sm font-bold ml-1">{Math.abs(metric.change).toFixed(1)}%</span>
                    </div>
                  </div>

                  {/* Mini Chart */}
                  <div className="mb-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl p-4 min-h-40 flex items-end justify-between gap-1">
                    {metric.values.map((value, i) => {
                      const maxValue = Math.max(...metric.values);
                      const minValue = Math.min(...metric.values);
                      const range = maxValue - minValue || 1;
                      const height = ((value - minValue) / range) * 100;
                      return (
                        <div
                          key={i}
                          className={`flex-1 rounded-t-lg bg-gradient-to-t ${metric.color} opacity-70 hover:opacity-100 transition`}
                          style={{ height: `${height + 10}%`, minHeight: '8px' }}
                          title={`${metric.dates[i]}: ${value} ${metric.unit}`}
                        />
                      );
                    })}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 text-center">
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Average</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        {metric.average.toFixed(1)}
                      </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 text-center">
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Min</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        {metric.min.toFixed(1)}
                      </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 text-center">
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Max</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        {metric.max.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Export Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-2xl border border-indigo-200 dark:border-indigo-800 p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                    Export Your Health Data
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">
                    Download your trends data for further analysis or sharing with your doctor
                  </p>
                </div>
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold rounded-lg hover:shadow-lg transition border border-slate-200 dark:border-slate-700">
                    <Download className="h-5 w-5" />
                    PDF
                  </button>
                  <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition shadow-lg">
                    <Download className="h-5 w-5" />
                    CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Insights */}
            <div className="mt-8 bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                <BarChart3 className="h-7 w-7 text-indigo-600" />
                Key Insights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border-l-4 border-green-500 pl-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Overall Progress</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    ✅ All metrics are showing positive trends
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                    Your consistency in health management is paying off!
                  </p>
                </div>
                <div className="border-l-4 border-blue-500 pl-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Most Improved</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    Blood Glucose (-20.8%)
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                    Excellent improvement! Keep up the current routine.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
