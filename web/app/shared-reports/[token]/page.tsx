'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, Download, Eye, EyeOff, Loader } from 'lucide-react';
import Link from 'next/link';

interface SharedReport {
  id: string;
  report: {
    id: string;
    report_type: string;
    file_name: string;
    status: string;
    key_findings: string;
    analysis_summary: string;
    uploaded_at: string;
  };
  shared_by: {
    name: string;
    email: string;
  };
  message: string;
  view_count: number;
  last_viewed_at: string;
  shared_at: string;
}

export default function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  const resolvedParams = React.use(params);
  const [report, setReport] = useState<SharedReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSummary, setShowSummary] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    const fetchSharedReport = async () => {
      if (!API_URL) {
        setError('API URL not configured');
        setLoading(false);
        return;
      }

      try {
        const url = `${API_URL}/api/v1/report-sharings/${resolvedParams.token}`;
        console.log('Fetching from:', url);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('Error response:', errorData);

          if (response.status === 404) {
            throw new Error('Shared report not found or link has expired');
          }
          throw new Error(errorData.error || 'Failed to load shared report');
        }

        const data = await response.json();
        console.log('Report data received:', data);
        setReport(data);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load report');
      } finally {
        setLoading(false);
      }
    };

    fetchSharedReport();
  }, [resolvedParams.token, API_URL]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Loading shared report...</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">If this takes too long, check browser console (F12) for errors</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg max-w-md w-full p-6 border border-red-200 dark:border-red-800">
          <div className="flex gap-3 mb-4">
            <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-red-900 dark:text-red-300">Error</h2>
              <p className="text-red-700 dark:text-red-400 mt-1">{error}</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            The link may have expired or been revoked by the person who shared it.
          </p>
          <Link
            href="/"
            className="block text-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-300">Report not found</p>
        </div>
      </div>
    );
  }

  const reportData = report.report;
  const sharedByInfo = report.shared_by;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden mb-6">
          {/* Blue Banner */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white">
            <h1 className="text-3xl font-bold mb-2">Medical Report</h1>
            <p className="text-indigo-100">Shared with you by {sharedByInfo.name}</p>
          </div>

          {/* Shared By Info */}
          <div className="p-6 border-b border-gray-200 dark:border-slate-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Shared By</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {sharedByInfo.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{sharedByInfo.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Shared On</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {new Date(report.shared_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {new Date(report.shared_at).toLocaleTimeString('en-US')}
                </p>
              </div>
            </div>

            {report.message && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-900 dark:text-blue-300">
                  <strong>Message from sender:</strong> {report.message}
                </p>
              </div>
            )}
          </div>

          {/* Report Details */}
          <div className="p-6 border-b border-gray-200 dark:border-slate-700">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Report Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">File Name</p>
                <p className="text-gray-900 dark:text-white font-medium break-all">{reportData.file_name || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Report Type</p>
                <p className="text-gray-900 dark:text-white font-medium capitalize">
                  {reportData.report_type ? reportData.report_type : 'General'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  reportData.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                  reportData.status === 'processing' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300' :
                  reportData.status === 'failed' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' :
                  'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300'
                }`}>
                  {reportData.status ? reportData.status.charAt(0).toUpperCase() + reportData.status.slice(1) : 'Unknown'}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Uploaded</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {new Date(reportData.uploaded_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Summary Section */}
          {(reportData.key_findings || reportData.analysis_summary) ? (
            <div className="p-6 border-b border-gray-200 dark:border-slate-700">
              <button
                onClick={() => setShowSummary(!showSummary)}
                className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white mb-4 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                {showSummary ? (
                  <Eye className="h-5 w-5" />
                ) : (
                  <EyeOff className="h-5 w-5" />
                )}
                {showSummary ? 'Hide' : 'Show'} Analysis Summary
              </button>

              {showSummary && (
                <div className="space-y-4">
                  {reportData.key_findings && (
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Key Findings
                      </h3>
                      <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg text-gray-700 dark:text-gray-300 whitespace-pre-wrap text-sm">
                        {reportData.key_findings}
                      </div>
                    </div>
                  )}

                  {reportData.analysis_summary && (
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Analysis Summary
                      </h3>
                      <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg text-gray-700 dark:text-gray-300 whitespace-pre-wrap text-sm">
                        {reportData.analysis_summary}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                ℹ️ Analysis summary will be available once the report has been processed.
              </p>
            </div>
          )}

          {/* Download Section */}
          <div className="p-6 bg-gray-50 dark:bg-slate-700/50">
            <button
              onClick={() => {
                const token = resolvedParams?.token || params?.token;
                console.log('Download button clicked, token:', token);

                if (!token) {
                  alert('Error: Share token not found');
                  return;
                }

                const downloadUrl = `${API_URL}/api/v1/reports/${reportData.id}/download?share_token=${encodeURIComponent(token)}`;
                console.log('Download URL:', downloadUrl);

                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = reportData.file_name;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              <Download className="h-5 w-5" />
              Download Report
            </button>
          </div>

          {/* View Statistics */}
          <div className="p-6 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-600 dark:text-gray-400">
            <p>
              Views: <strong>{report.view_count}</strong>
              {report.last_viewed_at && (
                <span>
                  {' '}
                  • Last viewed:{' '}
                  {new Date(report.last_viewed_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            ✓ This report is shared with you and can be viewed without creating an account.
            <br />
            ✓ The person who shared it can revoke access at any time.
            <br />
            ✓ This link is private and secure.
          </p>
        </div>
      </div>
    </div>
  );
}
