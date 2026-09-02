'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, CheckCircle, ArrowRight } from 'lucide-react';

interface Report {
  id: string;
  name: string;
  created_at: string;
  status: string;
  key_findings: string[];
  analysis_summary: string;
}

export function RecentReportCard() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch('/api/v1/reports?limit=1&sort=created_at:desc');
        if (!response.ok) {
          throw new Error('Failed to fetch report');
        }
        const data = await response.json();
        setReport(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch report');
        setReport(null);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, []);

  // Loading state - skeleton
  if (loading) {
    return (
      <div
        data-testid="report-card-skeleton"
        className="h-64 bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 animate-pulse"
      >
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full mb-4"></div>
        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-red-500">
        <p className="text-red-600 dark:text-red-400 text-sm mb-4">{error}</p>
        <Link
          href="/reports"
          className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
        >
          View all reports
        </Link>
      </div>
    );
  }

  // Empty state
  if (!report) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-indigo-500 text-center">
        <FileText className="w-12 h-12 text-indigo-600 dark:text-indigo-400 mx-auto mb-4" />
        <p className="text-slate-700 dark:text-slate-300 mb-4">No reports yet</p>
        <Link
          href="/reports/upload"
          className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
        >
          Upload Report
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  // Success state - render report card
  const formattedDate = new Date(report.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
      {/* Header Section */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          Latest Report
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{report.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-500 mb-3">{formattedDate}</p>

        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2.5 py-0.5 rounded-full text-xs font-medium">
          <CheckCircle className="w-3 h-3" />
          {report.status}
        </div>
      </div>

      {/* Key Findings Section */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Key Metrics
        </p>
        <div className="flex flex-wrap gap-2">
          {report.key_findings.slice(0, 3).map((finding, index) => (
            <div
              key={index}
              className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium"
            >
              {finding}
            </div>
          ))}
        </div>
      </div>

      {/* Analysis Summary */}
      <p className="text-sm text-slate-700 dark:text-slate-300 mb-6 line-clamp-2">
        {report.analysis_summary}
      </p>

      {/* CTA Button */}
      <Link
        href={`/reports/${report.id}`}
        className="group inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:gap-2 transition-all font-medium"
      >
        View Full Analysis
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
