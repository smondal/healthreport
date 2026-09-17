'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import { AlertCircle, CheckCircle, AlertTriangle, Heart, TrendingUp, TrendingDown, Trash2, Download } from 'lucide-react';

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
    report_type?: string;
    analysis_skipped?: boolean;
  };
  findings: Finding[];
  trends: Trend[];
  analysis: Analysis | null;
}

export default function ReportDetailPage() {
  const { t, language } = useTranslations();
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token } = useAuth();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'abnormal':
        return <AlertTriangle className="h-6 w-6 text-orange-600" />;
      case 'critical':
        return <AlertCircle className="h-6 w-6 text-red-600" />;
      default:
        return <AlertCircle className="h-6 w-6 text-slate-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'bg-green-50 border-green-200 text-green-900';
      case 'abnormal':
        return 'bg-orange-50 border-orange-200 text-orange-900';
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-900';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-900';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return '🔴';
      case 'high':
        return '🟠';
      case 'moderate':
        return '🟡';
      default:
        return '🟢';
    }
  };

  const getHealthStatus = () => {
    if (!data?.findings.length) return 'No Data';
    const critical = data.findings.filter(f => f.status === 'critical').length;
    const abnormal = data.findings.filter(f => f.status === 'abnormal').length;

    if (critical > 0) return 'Critical Issues Found';
    if (abnormal > 0) return 'Some Abnormalities';
    return 'All Tests Normal';
  };

  const getHealthColor = () => {
    if (!data?.findings.length) return 'from-slate-500 to-slate-600';
    const critical = data.findings.filter(f => f.status === 'critical').length;
    const abnormal = data.findings.filter(f => f.status === 'abnormal').length;

    if (critical > 0) return 'from-red-500 to-red-600';
    if (abnormal > 0) return 'from-orange-500 to-orange-600';
    return 'from-green-500 to-green-600';
  };

  const handleAnalyzeWithAi = async () => {
    if (!params.id || !token) return;

    setAnalyzing(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}/analyze`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) throw new Error('Failed to start analysis');

      // Refresh the page data after analysis starts
      setTimeout(() => {
        window.location.reload();
      }, 2000);

      setAnalysisComplete(true);
    } catch (err) {
      console.error('Analysis error:', err);
      alert('Failed to start analysis. Please try again.');
      setAnalyzing(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!params.id || !token) return;

    const confirmDelete = confirm('Are you sure you want to delete this report? This action cannot be undone.');
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) throw new Error('Failed to delete report');

      alert('Report deleted successfully');
      router.push('/reports');
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete report. Please try again.');
    }
  };

  const abnormalFindings = data?.findings.filter(f => f.status !== 'normal') || [];
  const normalFindings = data?.findings.filter(f => f.status === 'normal') || [];

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
            {t('rxanalyze')}
          </Link>
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium transition">Dashboard</Link>
            <Link href="/reports" className="text-slate-600 hover:text-indigo-600 font-medium transition">{t('yourReports')}</Link>
            <Link href="/profile" className="text-slate-600 hover:text-indigo-600 font-medium transition">{t('profile')}</Link>
            {error && <p className="text-red-800 font-medium">{error}</p>}
            {!loading && data && data.report.can_delete && (
              <button
                onClick={handleDeleteReport}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-lg font-medium transition flex items-center gap-2"
                title={
                  data.report.status !== 'completed' ? 'Delete unprocessed report' :
                  data.report.report_type === 'general' ? 'Delete prescription' :
                  'Delete (Admin only)'
                }
              >
                <Trash2 className="h-5 w-5" />
                Delete
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Loading state */}
      {loading && (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
          <p className="mt-4 text-slate-600 font-medium">{t('loading')}</p>
        </div>
      )}

      {/* Report Content */}
      {!loading && data && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Health Status Overview - Only for analyzed reports */}
          {!data.report.analysis_skipped && (
            <div className={`bg-gradient-to-r ${getHealthColor()} rounded-2xl shadow-xl p-8 text-white mb-8`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-white/80 text-sm uppercase tracking-wider font-medium">Health Status</p>
                    <h1 className="text-4xl font-bold mt-2">{getHealthStatus()}</h1>
                  </div>
                  <Heart className="h-16 w-16 text-white/30" />
                </div>
                <p className="text-white/90">Last analyzed: {formatDate(data.report.processing_completed_at)}</p>
              </div>
            )}

            {/* Key Metrics - Only for analyzed reports */}
            {!data.report.analysis_skipped && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-600">
                  <p className="text-slate-600 text-sm font-medium uppercase">Total Tests</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-2">{data.findings.length}</p>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-600">
                  <p className="text-slate-600 text-sm font-medium uppercase">Abnormal Results</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">{abnormalFindings.length}</p>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
                  <p className="text-slate-600 text-sm font-medium uppercase">Normal Results</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{normalFindings.length}</p>
                </div>
              </div>
            )}

            {/* Medical Disclaimer */}
            <div className="bg-amber-50 border-l-4 border-amber-500 rounded-xl p-6 mb-8 flex gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900 mb-1">Important Medical Disclaimer</p>
                <p className="text-amber-800">This AI-generated analysis is for informational purposes only and should not be considered a medical diagnosis. Always consult with a qualified healthcare professional to discuss these results and any concerns.</p>
              </div>
            </div>

            {/* Prescription/Note Message - No Analysis Available */}
            {data.report.analysis_skipped && !analysisComplete && (
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 mb-8">
                <div className="flex gap-4">
                  <AlertCircle className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold text-blue-900 mb-2">ℹ️ Document Stored Successfully</p>
                    {data.report.report_type === 'general' ? (
                      <>
                        <p className="text-blue-800 mb-3">Your prescription or document has been securely saved and is ready for use.</p>
                      </>
                    ) : (
                      <>
                        <p className="text-blue-800 mb-3">Your document has been securely saved. You can now analyze it with AI to get insights and recommendations.</p>
                        <p className="text-sm text-blue-700 mb-4">💡 <strong>Analyze with AI:</strong> Get detailed findings, personalized recommendations, and health insights (estimated cost: ~$0.03-0.05)</p>
                      </>
                    )}
                    <div className="flex gap-3 flex-wrap">
                      {data.report.report_type !== 'general' && (
                        <button
                          onClick={handleAnalyzeWithAi}
                          disabled={analyzing}
                          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg font-medium transition"
                        >
                          {analyzing ? '🔄 Analyzing...' : '🤖 Analyze with AI'}
                        </button>
                      )}
                      <button
                        onClick={() => {
                          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}/download`, {
                            headers: { Authorization: `Bearer ${token}` }
                          })
                          .then(async res => {
                            if (!res.ok) {
                              const errorText = await res.text();
                              console.error('Server error response:', errorText);
                              try {
                                const errorJson = JSON.parse(errorText);
                                throw new Error(errorJson.error || errorText);
                              } catch {
                                throw new Error(errorText || `HTTP ${res.status}`);
                              }
                            }
                            return res.blob();
                          })
                          .then(blob => {
                            // Create object URL with proper blob type
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = data.report.filename;
                            document.body.appendChild(link);
                            link.click();
                            // Cleanup
                            setTimeout(() => {
                              window.URL.revokeObjectURL(url);
                              document.body.removeChild(link);
                            }, 100);
                          })
                          .catch(err => {
                            console.error('Download error:', err);
                            alert('Failed to download document: ' + err.message);
                          });
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
                      >
                        ⬇️ Download Document
                      </button>
                      <button
                        onClick={handleDeleteReport}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AI Analysis */}
            {data.analysis && (
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-slate-900">AI Analysis & Findings</h2>
                  <span className="text-4xl">{getUrgencyIcon(data.analysis.urgency)}</span>
                </div>

                {data.analysis.urgency && (
                  <div className="mb-6">
                    <span className={`inline-block px-6 py-3 rounded-full font-bold text-lg ${
                      data.analysis.urgency === 'critical' ? 'bg-red-100 text-red-800' :
                      data.analysis.urgency === 'high' ? 'bg-orange-100 text-orange-800' :
                      data.analysis.urgency === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      Priority Level: {data.analysis.urgency.charAt(0).toUpperCase() + data.analysis.urgency.slice(1)}
                    </span>
                  </div>
                )}

                <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-6 mb-6 border-l-4 border-indigo-600">
                  <p className="text-slate-800 leading-relaxed text-lg">{data.analysis.summary}</p>
                </div>

                {/* Health Conditions */}
                {data.analysis.possible_conditions && data.analysis.possible_conditions.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-6">Possible Health Considerations</h3>
                    <div className="space-y-4">
                      {data.analysis.possible_conditions.map((condition: any, idx: number) => (
                        <div key={idx} className="border-2 border-slate-200 rounded-xl p-6 hover:border-indigo-300 transition">
                          <div className="flex items-start justify-between mb-3">
                            <h4 className="text-xl font-bold text-slate-900">{condition.name}</h4>
                            {condition.likelihood && (
                              <span className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full font-bold">
                                {Math.round(condition.likelihood * 100)}% Likelihood
                              </span>
                            )}
                          </div>
                          <p className="text-slate-700 leading-relaxed">{condition.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Abnormal Findings - Detailed */}
            {abnormalFindings.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                  Issues That Need Attention
                </h2>
                <div className="space-y-6">
                  {abnormalFindings.map((finding, idx) => (
                    <div key={idx} className={`border-2 rounded-xl p-6 ${getStatusColor(finding.status)}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          {getStatusIcon(finding.status)}
                          <div>
                            <h3 className="text-2xl font-bold">{finding.test_name}</h3>
                            <p className="text-sm mt-1 opacity-75">
                              What it measures: Common health indicator
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="bg-white/50 rounded-lg p-4">
                          <p className="text-sm font-medium opacity-75">Your Result</p>
                          <p className="text-2xl font-bold mt-1">{finding.value} {finding.unit}</p>
                        </div>
                        <div className="bg-white/50 rounded-lg p-4">
                          <p className="text-sm font-medium opacity-75">Normal Range</p>
                          <p className="text-2xl font-bold mt-1">{finding.reference_min} - {finding.reference_max}</p>
                        </div>
                        <div className="bg-white/50 rounded-lg p-4">
                          <p className="text-sm font-medium opacity-75">Status</p>
                          <p className="text-2xl font-bold mt-1 capitalize">{finding.status}</p>
                        </div>
                      </div>

                      <div className="bg-white/30 rounded-lg p-4 mt-4">
                        <p className="text-sm font-medium mb-2">What this means:</p>
                        <p>
                          {finding.value > finding.reference_max
                            ? `Your ${finding.test_name} is HIGHER than the normal range. This may indicate potential health concerns that should be discussed with your doctor.`
                            : `Your ${finding.test_name} is LOWER than the normal range. This may indicate potential health concerns that should be discussed with your doctor.`
                          }
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Normal Findings */}
            {normalFindings.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  Healthy Results
                </h2>
                <div className="space-y-3">
                  {normalFindings.map((finding, idx) => (
                    <div key={idx} className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{finding.test_name}</p>
                        <p className="text-sm text-slate-600 mt-1">{finding.value} {finding.unit} (Normal: {finding.reference_min}-{finding.reference_max})</p>
                      </div>
                      <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trends */}
            {data.trends.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-6">Health Trends Over Time</h2>
                <div className="space-y-6">
                  {data.trends.map((trend, idx) => (
                    <div key={idx} className="border-2 border-slate-200 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-slate-900">{trend.test_name}</h3>
                        <div className="flex items-center gap-2">
                          {trend.direction === 'improving' && <TrendingDown className="h-6 w-6 text-green-600" />}
                          {trend.direction === 'worsening' && <TrendingUp className="h-6 w-6 text-red-600" />}
                          <span className={`text-2xl font-bold ${
                            trend.change_percent > 0 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {trend.change_percent > 0 ? '+' : ''}{trend.change_percent}%
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-bold text-slate-600 mb-3 uppercase">Values Over Time</p>
                          <div className="flex flex-wrap gap-2">
                            {trend.values.map((v, i) => (
                              <div key={i} className="bg-gradient-to-r from-indigo-100 to-blue-100 px-4 py-2 rounded-lg font-semibold text-slate-900">
                                {v}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-600 mb-3 uppercase">Dates</p>
                          <div className="flex flex-wrap gap-2">
                            {trend.dates.map((d, i) => (
                              <div key={i} className="bg-slate-100 px-3 py-2 rounded-lg text-sm text-slate-700">
                                {new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className={`mt-6 p-4 rounded-lg ${
                        trend.direction === 'improving' ? 'bg-green-50 text-green-900' : 'bg-red-50 text-red-900'
                      }`}>
                        <p className="font-bold">Trend: {trend.direction === 'improving' ? '📉 Improving' : '📈 Worsening'}</p>
                        <p className="text-sm mt-1">This value is {trend.direction === 'improving' ? 'moving towards normal' : 'moving away from normal'} range.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl shadow-lg p-8 text-white mb-8">
            <h2 className="text-3xl font-bold mb-6">Next Steps</h2>
            <ul className="space-y-4">
              <li className="flex gap-4 items-start">
                <span className="text-2xl">1️⃣</span>
                <div>
                  <p className="font-bold">Find Recommended Specialists</p>
                  <p className="text-indigo-50">View AI-recommended specialists based on your findings and connect with doctors in your area.</p>
                  <Link
                    href={`/reports/${params.id}/doctors`}
                    className="inline-block mt-2 px-4 py-2 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition"
                  >
                    View Recommended Specialists →
                  </Link>
                </div>
              </li>
              <li className="flex gap-4 items-start">
                <span className="text-2xl">2️⃣</span>
                <div>
                  <p className="font-bold">Review Your Diet Plan</p>
                  <p className="text-indigo-50">Check your personalized nutrition recommendations.</p>
                </div>
              </li>
              <li className="flex gap-4 items-start">
                <span className="text-2xl">3️⃣</span>
                <div>
                  <p className="font-bold">Track Your Progress</p>
                  <p className="text-indigo-50">Upload follow-up reports to monitor changes over time.</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-4 justify-center mb-8">
            <Link
              href="/reports"
              className="px-8 py-4 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg transition shadow-lg"
            >
              ← Back to Reports
            </Link>
            <Link
              href={`/reports/${params.id}/doctors`}
              className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold rounded-lg transition shadow-lg"
            >
              👨‍⚕️ Find Specialists
            </Link>
            <Link
              href={`/reports/${params.id}/diet`}
              className="px-8 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-lg transition shadow-lg"
            >
              🥗 View Diet Plan
            </Link>
            <Link
              href="/reports/upload"
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition shadow-lg"
            >
              + Upload Another Report
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
