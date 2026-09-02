'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import LanguageSelector from '@/app/components/LanguageSelector';
import Header from '@/app/components/Header';
import ReportUploadModal from '@/app/components/ReportUploadModal';
import { useAuthInit } from '@/lib/useAuthInit';
import { FileText, Upload, Calendar, CheckCircle, Clock, AlertCircle, AlertTriangle, ArrowRight, Filter, User, Trash2, RotateCcw } from 'lucide-react';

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
  const { isAuthenticated, token, user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);

  const { isReady } = useAuthInit();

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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case 'processing':
        return <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />;
      case 'failed':
        return <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />;
      default:
        return <FileText className="h-5 w-5 text-slate-600 dark:text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'processing':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 border-red-200 dark:border-red-800';
      default:
        return 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-600';
    }
  };

  const deleteReport = async (reportId: string) => {
    if (!confirm('Are you sure you want to delete this failed report?')) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${reportId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to delete report');

      setReports(reports.filter(r => r.id !== reportId));
    } catch (err: any) {
      console.error('Delete error:', err);
      alert('Failed to delete report: ' + err.message);
    }
  };

  const handleUploadSuccess = (reportId: string) => {
    // Refresh reports list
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
      } catch (err) {
        console.error('Fetch error:', err);
      }
    };

    fetchReports();
  };

  const filteredReports = filterStatus === 'all'
    ? reports
    : reports.filter(r => r.status === filterStatus);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Consistent Header */}
      <Header title="Your Medical Reports" description="Manage and analyze your uploaded medical documents" />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link href="/dashboard" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium mb-6 inline-flex items-center gap-2">
          ← Back to Dashboard
        </Link>

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
                <FileText className="h-10 w-10 text-indigo-600" />
                Your Medical Reports
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Manage and analyze your uploaded medical documents
              </p>
            </div>
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold rounded-lg transition shadow-lg whitespace-nowrap"
            >
              <Upload className="h-5 w-5" />
              Upload Report
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-l-4 border-blue-500">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Reports</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{reports.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-l-4 border-green-500">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Completed</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{reports.filter(r => r.status === 'completed').length}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-l-4 border-yellow-500">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Processing</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{reports.filter(r => r.status === 'processing').length}</p>
            </div>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="mb-8 p-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-800 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">{t('loading')}</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && reports.length === 0 && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border-2 border-dashed border-indigo-200 dark:border-indigo-800 p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">No Reports Yet</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg mb-8 max-w-md mx-auto">
              Upload your first medical report to begin your health journey with AI-powered analysis and personalized recommendations.
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold rounded-lg transition shadow-lg"
            >
              <Upload className="h-6 w-6" />
              Upload Your First Report
            </button>
          </div>
        )}

        {/* Filter Section */}
        {!loading && reports.length > 0 && (
          <>
            <div className="mb-6 flex flex-wrap gap-3">
              <button
                onClick={() => setFilterStatus('all')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                  filterStatus === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Filter className="h-4 w-4" />
                All ({reports.length})
              </button>
              <button
                onClick={() => setFilterStatus('completed')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                  filterStatus === 'completed'
                    ? 'bg-green-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <CheckCircle className="h-4 w-4" />
                Completed ({reports.filter(r => r.status === 'completed').length})
              </button>
              <button
                onClick={() => setFilterStatus('processing')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                  filterStatus === 'processing'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Clock className="h-4 w-4" />
                Processing ({reports.filter(r => r.status === 'processing').length})
              </button>
            </div>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredReports.map(report => (
                <div
                  key={report.id}
                  className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 border-2 border-transparent hover:border-indigo-500 dark:hover:border-indigo-400"
                >
                  {/* Header */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-lg">
                      <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                        {report.filename}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Calendar className="h-4 w-4" />
                        {formatDate(report.uploaded_at)}
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border mb-4 ${getStatusColor(report.status)}`}>
                    {getStatusIcon(report.status)}
                    <span>{report.status.charAt(0).toUpperCase() + report.status.slice(1)}</span>
                  </div>

                  {/* Findings */}
                  {report.findings_count > 0 && (
                    <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-300">
                        <span className="font-bold">{report.findings_count}</span> findings detected
                      </p>
                    </div>
                  )}

                  {/* Action Button */}
                  {report.status === 'completed' && (
                    <Link
                      href={`/reports/${report.id}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold rounded-lg transition"
                    >
                      View Analysis
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}

                  {report.status === 'processing' && (
                    <div className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 font-semibold rounded-lg text-center">
                      Processing... Please wait
                    </div>
                  )}

                  {report.status === 'failed' && (
                    <div className="space-y-3">
                      <div className="w-full px-4 py-3 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 font-semibold rounded-lg text-center">
                        Analysis Failed
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Retry Upload
                        </button>
                        <button
                          onClick={() => deleteReport(report.id)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
                          title="Delete this failed report"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Upload Modal */}
      <ReportUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  );
}
