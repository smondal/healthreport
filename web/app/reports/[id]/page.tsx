'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';

interface Finding {
  test_name: string;
  value: number;
  unit: string;
  reference_min: number;
  reference_max: number;
  status: string;
}

interface Trend {
  test_name: string;
  values: number[];
  dates: string[];
  direction: string;
  change_percent: number;
}

interface Analysis {
  summary: string;
  urgency: string;
  possible_conditions: any[];
}

interface ReportData {
  report: {
    id: string;
    filename: string;
    uploaded_at: string;
    file_size: number;
    processing_completed_at: string;
  };
  findings: Finding[];
  trends: Trend[];
  analysis: Analysis | null;
}

export default function ReportDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token } = useAuth();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (!token || !params.id) return;

    const fetchReport = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}/dashboard`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch report');

        const reportData = await response.json();
        setData(reportData);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load report');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [token, params.id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20';
      case 'abnormal':
        return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20';
      case 'critical':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/20';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400';
      case 'moderate':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      default:
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'improving':
        return '📉';
      case 'worsening':
        return '📈';
      default:
        return '→';
    }
  };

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
            <Link href="/reports" className="text-slate-600 dark:text-slate-400 hover:text-indigo-600">
              Reports
            </Link>
            <Link href="/profile" className="text-slate-600 dark:text-slate-400 hover:text-indigo-600">
              Profile
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link href="/reports" className="text-indigo-600 dark:text-indigo-400 hover:underline mb-8 inline-block">
          ← Back to Reports
        </Link>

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
            <p className="text-slate-600 dark:text-slate-400">Loading report details...</p>
          </div>
        )}

        {/* Report details */}
        {!loading && data && (
          <>
            {/* Header */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 mb-8">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
                {data.report.filename}
              </h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-slate-600 dark:text-slate-400">Uploaded</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {formatDate(data.report.uploaded_at)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-600 dark:text-slate-400">File Size</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {(data.report.file_size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <div>
                  <p className="text-slate-600 dark:text-slate-400">Analyzed</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {formatDate(data.report.processing_completed_at)}
                  </p>
                </div>
              </div>
            </div>

            {/* Medical Disclaimer */}
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-6 mb-8">
              <p className="text-sm text-amber-800 dark:text-amber-300">
                ⚠️ <strong>Important:</strong> This AI-generated analysis is for informational purposes only and should not be considered a medical diagnosis.
                Please consult with a qualified healthcare professional to discuss these results.
              </p>
            </div>

            {/* AI Analysis */}
            {data.analysis && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">AI Analysis</h2>

                <div className="mb-6">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {data.analysis.summary}
                  </p>
                </div>

                {data.analysis.urgency && (
                  <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${getUrgencyColor(data.analysis.urgency)} mb-6`}>
                    Priority: {data.analysis.urgency.charAt(0).toUpperCase() + data.analysis.urgency.slice(1)}
                  </div>
                )}

                {data.analysis.possible_conditions && data.analysis.possible_conditions.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-4">Possible Health Considerations</h3>
                    <div className="space-y-4">
                      {data.analysis.possible_conditions.map((condition: any, idx: number) => (
                        <div key={idx} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                          <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
                            {condition.name}
                          </h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                            {condition.description}
                          </p>
                          {condition.likelihood && (
                            <p className="text-xs text-slate-500 dark:text-slate-500">
                              Likelihood: {Math.round(condition.likelihood * 100)}%
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Findings */}
            {data.findings.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Lab Results</h2>
                <div className="space-y-4">
                  {data.findings.map((finding, idx) => (
                    <div key={idx} className={`p-4 rounded-lg border ${getStatusColor(finding.status)}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-white">
                            {finding.test_name}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Reference range: {finding.reference_min} - {finding.reference_max} {finding.unit}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-slate-900 dark:text-white">
                          {finding.value} {finding.unit}
                        </span>
                      </div>
                      <div className="text-xs font-semibold">
                        Status: {finding.status.charAt(0).toUpperCase() + finding.status.slice(1)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trends */}
            {data.trends.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Health Trends</h2>
                <div className="space-y-6">
                  {data.trends.map((trend, idx) => (
                    <div key={idx} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                          {trend.test_name}
                        </h3>
                        <span className="text-2xl">{getTrendIcon(trend.direction)}</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Values:</p>
                          <div className="flex gap-2">
                            {trend.values.map((v, i) => (
                              <div
                                key={i}
                                className="px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded text-sm font-semibold"
                              >
                                {v}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Dates:</p>
                          <div className="flex gap-2 text-xs">
                            {trend.dates.map((d, i) => (
                              <div
                                key={i}
                                className="px-2 py-2 bg-slate-100 dark:bg-slate-700 rounded"
                              >
                                {new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4 text-sm">
                        <div>
                          <p className="text-slate-600 dark:text-slate-400">Trend</p>
                          <p className="font-semibold text-slate-900 dark:text-white capitalize">
                            {trend.direction}
                          </p>
                        </div>
                        {trend.change_percent !== null && (
                          <div>
                            <p className="text-slate-600 dark:text-slate-400">Change</p>
                            <p className={`font-semibold ${trend.change_percent > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                              {trend.change_percent > 0 ? '+' : ''}{trend.change_percent}%
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-4 justify-center mb-8">
              <Link
                href="/reports"
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
              >
                ← Back to Reports
              </Link>
              <Link
                href={`/reports/${params.id}/diet`}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition"
              >
                🥗 View Diet Plan
              </Link>
              <Link
                href="/reports/upload"
                className="px-6 py-3 bg-slate-600 hover:bg-slate-700 text-white font-semibold rounded-lg transition"
              >
                + Upload Another Report
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
