'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import {
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  Heart,
  Apple,
  Dumbbell,
  Users,
  Stethoscope,
  Activity,
  Share2,
  Printer,
  ChevronDown,
  ExternalLink,
  Zap,
  TrendingDown,
  ArrowLeft,
} from 'lucide-react';
import LanguageSelector from '@/app/components/LanguageSelector';

// TypeScript Interfaces
interface Recommendation {
  id: string;
  type: 'lifestyle' | 'dietary' | 'medical_followup' | 'general';
  category: 'diet' | 'exercise' | 'lifestyle' | 'medical' | 'monitoring';
  text: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

interface RecommendationGroup {
  category: string;
  icon: React.ReactNode;
  color: string;
  badgeColor: string;
  recommendations: Recommendation[];
}

interface ReportHeader {
  id: string;
  filename: string;
  uploaded_at: string;
  processing_completed_at: string;
}

interface PageData {
  report: ReportHeader;
  recommendations: Recommendation[];
}

// Color mapping utilities
const getUrgencyColor = (urgency: string) => {
  switch (urgency) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    default:
      return 'bg-green-100 text-green-800 border-green-300';
  }
};

const getUrgencyBadgeClass = (urgency: string) => {
  switch (urgency) {
    case 'critical':
      return 'bg-red-500 text-white';
    case 'high':
      return 'bg-orange-500 text-white';
    case 'medium':
      return 'bg-yellow-500 text-white';
    default:
      return 'bg-green-500 text-white';
  }
};

const getUrgencyLabel = (urgency: string) => {
  switch (urgency) {
    case 'critical':
      return '🔴 Urgent';
    case 'high':
      return '🟠 Important';
    case 'medium':
      return '🟡 Moderate';
    default:
      return '🟢 General';
  }
};

// Category Icons and Colors
const getCategoryInfo = (category: string) => {
  switch (category) {
    case 'diet':
      return {
        icon: <Apple className="h-6 w-6" />,
        label: 'Diet & Nutrition',
        color: 'from-green-500 to-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
      };
    case 'exercise':
      return {
        icon: <Dumbbell className="h-6 w-6" />,
        label: 'Exercise & Activity',
        color: 'from-blue-500 to-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
      };
    case 'lifestyle':
      return {
        icon: <Heart className="h-6 w-6" />,
        label: 'Lifestyle Changes',
        color: 'from-purple-500 to-purple-600',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
      };
    case 'medical':
      return {
        icon: <Stethoscope className="h-6 w-6" />,
        label: 'Doctor Consultations',
        color: 'from-indigo-500 to-indigo-600',
        bgColor: 'bg-indigo-50',
        borderColor: 'border-indigo-200',
      };
    case 'monitoring':
      return {
        icon: <Activity className="h-6 w-6" />,
        label: 'Follow-up Tests',
        color: 'from-cyan-500 to-cyan-600',
        bgColor: 'bg-cyan-50',
        borderColor: 'border-cyan-200',
      };
    default:
      return {
        icon: <AlertCircle className="h-6 w-6" />,
        label: 'General Recommendations',
        color: 'from-slate-500 to-slate-600',
        bgColor: 'bg-slate-50',
        borderColor: 'border-slate-200',
      };
  }
};

export default function RecommendationsPage() {
  const { t, language } = useTranslations();
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token } = useAuth();
  const [data, setData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [shareMessage, setShareMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (!token || !params.id) return;

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch report info
        const reportResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}/dashboard`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!reportResponse.ok) {
          throw new Error('Failed to fetch report information');
        }

        const reportData = await reportResponse.json();

        // Fetch recommendations
        const recsResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}/recommendations`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Handle case where no recommendations exist
        if (recsResponse.status === 404 || !recsResponse.ok) {
          setData({
            report: reportData.report,
            recommendations: [],
          });
          setLoading(false);
          return;
        }

        const recsData = await recsResponse.json();
        setData({
          report: reportData.report,
          recommendations: Array.isArray(recsData) ? recsData : [],
        });
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [token, params.id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage('Link copied to clipboard!');
      setTimeout(() => setShareMessage(''), 3000);
    } catch (err) {
      setShareMessage('Failed to copy link');
      setTimeout(() => setShareMessage(''), 3000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Group recommendations by category
  const groupedRecommendations: Record<string, Recommendation[]> = {
    critical: [],
    urgent: [],
    diet: [],
    exercise: [],
    lifestyle: [],
    medical: [],
    monitoring: [],
  };

  if (data?.recommendations) {
    data.recommendations.forEach((rec) => {
      if (rec.urgency === 'critical') {
        groupedRecommendations.critical.push(rec);
      } else if (rec.urgency === 'high') {
        groupedRecommendations.urgent.push(rec);
      } else if (rec.category === 'diet') {
        groupedRecommendations.diet.push(rec);
      } else if (rec.category === 'exercise') {
        groupedRecommendations.exercise.push(rec);
      } else if (rec.category === 'lifestyle') {
        groupedRecommendations.lifestyle.push(rec);
      } else if (rec.category === 'medical') {
        groupedRecommendations.medical.push(rec);
      } else if (rec.category === 'monitoring') {
        groupedRecommendations.monitoring.push(rec);
      }
    });
  }

  const recommendationSections = [
    {
      key: 'critical',
      title: 'Urgent Actions',
      icon: <AlertTriangle className="h-6 w-6" />,
      color: 'from-red-600 to-red-700',
      bgColor: 'bg-red-50',
      count: groupedRecommendations.critical.length,
      recommendations: groupedRecommendations.critical,
    },
    {
      key: 'urgent',
      title: 'Important Actions',
      icon: <Zap className="h-6 w-6" />,
      color: 'from-orange-600 to-orange-700',
      bgColor: 'bg-orange-50',
      count: groupedRecommendations.urgent.length,
      recommendations: groupedRecommendations.urgent,
    },
    {
      key: 'diet',
      title: 'Diet & Nutrition',
      icon: <Apple className="h-6 w-6" />,
      color: 'from-green-600 to-green-700',
      bgColor: 'bg-green-50',
      count: groupedRecommendations.diet.length,
      recommendations: groupedRecommendations.diet,
    },
    {
      key: 'exercise',
      title: 'Exercise & Activity',
      icon: <Dumbbell className="h-6 w-6" />,
      color: 'from-blue-600 to-blue-700',
      bgColor: 'bg-blue-50',
      count: groupedRecommendations.exercise.length,
      recommendations: groupedRecommendations.exercise,
    },
    {
      key: 'lifestyle',
      title: 'Lifestyle Changes',
      icon: <Heart className="h-6 w-6" />,
      color: 'from-purple-600 to-purple-700',
      bgColor: 'bg-purple-50',
      count: groupedRecommendations.lifestyle.length,
      recommendations: groupedRecommendations.lifestyle,
    },
    {
      key: 'medical',
      title: 'Doctor Consultations',
      icon: <Stethoscope className="h-6 w-6" />,
      color: 'from-indigo-600 to-indigo-700',
      bgColor: 'bg-indigo-50',
      count: groupedRecommendations.medical.length,
      recommendations: groupedRecommendations.medical,
    },
    {
      key: 'monitoring',
      title: 'Follow-up Tests',
      icon: <Activity className="h-6 w-6" />,
      color: 'from-cyan-600 to-cyan-700',
      bgColor: 'bg-cyan-50',
      count: groupedRecommendations.monitoring.length,
      recommendations: groupedRecommendations.monitoring,
    },
  ];

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link
            href="/dashboard"
            className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent"
          >
            {t('medlens')}
          </Link>
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium transition">
              Dashboard
            </Link>
            <Link href="/reports" className="text-slate-600 hover:text-indigo-600 font-medium transition">
              {t('yourReports')}
            </Link>
            <Link href="/profile" className="text-slate-600 hover:text-indigo-600 font-medium transition">
              {t('profile')}
            </Link>
            <LanguageSelector />
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link
          href={`/reports/${params.id}`}
          className="text-indigo-600 hover:text-indigo-700 font-medium mb-8 inline-flex items-center gap-2 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('back')}
        </Link>

        {/* Error state */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
            <p className="mt-4 text-slate-600 font-medium">{t('loading')}</p>
          </div>
        )}

        {/* Content */}
        {!loading && data && (
          <>
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white mb-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-indigo-100 text-sm uppercase tracking-wider font-medium">
                    Health Recommendations
                  </p>
                  <h1 className="text-4xl font-bold mt-2">Personalized Health Plan</h1>
                </div>
                <Heart className="h-16 w-16 text-white/20" />
              </div>
              <p className="text-indigo-100">
                Report: {data.report.filename} · {formatDate(data.report.uploaded_at)}
              </p>
            </div>

            {/* Medical Disclaimer */}
            <div className="bg-amber-50 border-l-4 border-amber-500 rounded-xl p-6 mb-8 flex gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900 mb-1">Important Medical Disclaimer</p>
                <p className="text-amber-800">
                  These AI-generated recommendations are for informational purposes only. Always
                  consult with a qualified healthcare professional before making any health decisions.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition shadow-lg"
              >
                <Printer className="h-5 w-5" />
                Print Plan
              </button>
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition shadow-lg"
              >
                <Share2 className="h-5 w-5" />
                Share
              </button>
              {shareMessage && (
                <div className="flex items-center gap-2 px-4 py-3 bg-green-50 text-green-800 rounded-lg">
                  <CheckCircle className="h-5 w-5" />
                  {shareMessage}
                </div>
              )}
            </div>

            {/* No Recommendations State */}
            {data.recommendations.length === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center mb-8">
                <AlertCircle className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  No Recommendations Yet
                </h2>
                <p className="text-slate-600 mb-6">
                  Recommendations are being generated. Please check back in a few moments.
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition"
                >
                  Refresh
                </button>
              </div>
            )}

            {/* Recommendations Sections */}
            {recommendationSections.map((section) => (
              section.recommendations.length > 0 && (
                <div key={section.key} className="mb-8">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.key)}
                    className={`w-full bg-gradient-to-r ${section.color} text-white px-8 py-6 rounded-t-2xl flex items-center justify-between hover:shadow-lg transition`}
                  >
                    <div className="flex items-center gap-3">
                      {section.icon}
                      <div className="text-left">
                        <span className="text-xl font-bold">{section.title}</span>
                        <span className="ml-4 bg-white/30 px-3 py-1 rounded-full text-sm font-semibold">
                          {section.count} recommendation{section.count !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-6 w-6 transition-transform ${
                        expandedSections[section.key] ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Section Content */}
                  {expandedSections[section.key] && (
                    <div className={`${section.bgColor} rounded-b-2xl shadow-lg p-6 space-y-4 border-l-4 border-r-4 border-b-4 border-current`}
                      style={{
                        borderColor: section.color.includes('red')
                          ? '#dc2626'
                          : section.color.includes('orange')
                          ? '#ea580c'
                          : section.color.includes('green')
                          ? '#15803d'
                          : section.color.includes('blue')
                          ? '#1e40af'
                          : section.color.includes('purple')
                          ? '#6b21a8'
                          : section.color.includes('indigo')
                          ? '#312e81'
                          : '#0891b2',
                      }}
                    >
                      {section.recommendations.map((rec, idx) => (
                        <div
                          key={rec.id}
                          className="bg-white rounded-xl p-6 shadow hover:shadow-md transition"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="text-2xl font-bold text-slate-400">
                                  {idx + 1}.
                                </span>
                                <span
                                  className={`px-3 py-1 rounded-full text-sm font-bold ${getUrgencyBadgeClass(
                                    rec.urgency
                                  )}`}
                                >
                                  {getUrgencyLabel(rec.urgency)}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-slate-900 mt-2">
                                {rec.text.substring(0, 100)}
                                {rec.text.length > 100 ? '...' : ''}
                              </h3>
                            </div>
                          </div>

                          <p className="text-slate-700 leading-relaxed mb-4">{rec.text}</p>

                          <div className="flex items-center justify-between flex-wrap gap-3">
                            <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${getUrgencyColor(rec.urgency)}`}>
                              Priority: {rec.urgency.charAt(0).toUpperCase() + rec.urgency.slice(1)}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatDate(rec.created_at)}
                            </span>
                          </div>

                          {/* Action Buttons */}
                          <div className="mt-4 flex gap-3">
                            {rec.category === 'diet' && (
                              <Link
                                href={`/reports/${params.id}/diet`}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition text-sm"
                              >
                                <Apple className="h-4 w-4" />
                                View Diet Plan
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            )}
                            {rec.category === 'medical' && (
                              <Link
                                href={`/doctors?report=${params.id}`}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition text-sm"
                              >
                                <Stethoscope className="h-4 w-4" />
                                Find Specialists
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            )}
                            {rec.category === 'exercise' && (
                              <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition text-sm">
                                <Dumbbell className="h-4 w-4" />
                                Exercise Guide
                              </button>
                            )}
                            {rec.category === 'monitoring' && (
                              <button className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition text-sm">
                                <Activity className="h-4 w-4" />
                                Schedule Test
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            ))}

            {/* Quick Summary Card */}
            {data.recommendations.length > 0 && (
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl shadow-lg p-8 text-white mb-8">
                <h2 className="text-3xl font-bold mb-6">Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white/20 rounded-xl p-6 backdrop-blur-sm">
                    <p className="text-green-50 text-sm font-medium uppercase tracking-wider mb-2">
                      Total Recommendations
                    </p>
                    <p className="text-4xl font-bold">{data.recommendations.length}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-6 backdrop-blur-sm">
                    <p className="text-green-50 text-sm font-medium uppercase tracking-wider mb-2">
                      Critical Items
                    </p>
                    <p className="text-4xl font-bold">
                      {groupedRecommendations.critical.length +
                        groupedRecommendations.urgent.length}
                    </p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-6 backdrop-blur-sm">
                    <p className="text-green-50 text-sm font-medium uppercase tracking-wider mb-2">
                      Action Categories
                    </p>
                    <p className="text-4xl font-bold">
                      {recommendationSections.filter((s) => s.recommendations.length > 0).length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-wrap gap-4 justify-center mb-8">
              <Link
                href={`/reports/${params.id}`}
                className="px-8 py-4 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg transition shadow-lg inline-flex items-center gap-2"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Report
              </Link>
              <Link
                href={`/reports/${params.id}/diet`}
                className="px-8 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-lg transition shadow-lg inline-flex items-center gap-2"
              >
                <Apple className="h-5 w-5" />
                View Diet Plan
              </Link>
              <button
                onClick={handlePrint}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition shadow-lg inline-flex items-center gap-2"
              >
                <Printer className="h-5 w-5" />
                Print Recommendations
              </button>
            </div>
          </>
        )}
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          nav {
            display: none;
          }
          .no-print {
            display: none;
          }
          button:not(.no-print) {
            display: none;
          }
          a:not(.no-print) {
            text-decoration: none;
            color: inherit;
          }
        }
      `}</style>
    </div>
  );
}
