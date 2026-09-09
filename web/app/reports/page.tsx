'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import Header from '@/app/components/Header';
import ReportUploadModal from '@/app/components/ReportUploadModal';
import QuotaIndicator from '@/app/components/QuotaIndicator';
import { useAuthInit } from '@/lib/useAuthInit';
import { FileText, Upload, Calendar, CheckCircle, Clock, AlertCircle, AlertTriangle, ArrowRight, Filter, User, Trash2, RotateCcw, ChevronDown, Users, Beaker, ImageIcon, FileStack, Share2 } from 'lucide-react';
import ReportSharingModal from '@/app/components/ReportSharingModal';

interface Report {
  id: string;
  filename: string;
  uploaded_at: string;
  status: string;
  findings_count: number;
  family_member_id?: string;
  family_member_name?: string;
  report_type?: string;
}

interface FamilyMember {
  id: string;
  name: string;
  display_name: string;
  age?: number;
  is_primary?: boolean;
}

export default function ReportsPage() {
  const { t } = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, token, user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSharingModal, setShowSharingModal] = useState(false);
  const [selectedReportForSharing, setSelectedReportForSharing] = useState<Report | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { isReady } = useAuthInit();

  useEffect(() => {
    if (!token) return;
    fetchFamilyMembers();
  }, [token]);

  // Check if there's a member query parameter
  useEffect(() => {
    const memberParam = searchParams.get('member');
    if (memberParam && familyMembers.length > 0) {
      setSelectedMemberId(memberParam);
      const member = familyMembers.find((m) => m.id === memberParam);
      if (member) {
        setSelectedMember(member);
      }
    }
  }, [searchParams, familyMembers]);

  useEffect(() => {
    if (selectedMemberId) {
      fetchReports();
    }
  }, [selectedMemberId, token]);

  const fetchFamilyMembers = async () => {
    try {
      if (!token) return;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/family-members`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch family members');

      const data = await response.json();
      const members = data.family_members || [];
      setFamilyMembers(members);

      if (members.length > 0) {
        const primaryMember = members.find((m: FamilyMember) => m.is_primary) || members[0];
        setSelectedMemberId(primaryMember.id);
        setSelectedMember(primaryMember);
      }
    } catch (err: any) {
      console.error('Error fetching family members:', err);
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      if (!token || !selectedMemberId) return;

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

  const handleSelectMember = (member: FamilyMember) => {
    setSelectedMemberId(member.id);
    setSelectedMember(member);
    setIsDropdownOpen(false);
    setLoading(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case 'lab':
        return <Beaker className="h-5 w-5" />;
      case 'imaging':
        return <ImageIcon className="h-5 w-5" />;
      case 'general':
        return <FileStack className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const getReportTypeLabel = (type: string) => {
    switch (type) {
      case 'lab':
        return 'Lab Test';
      case 'imaging':
        return 'Scans';
      case 'general':
        return 'Prescription';
      default:
        return 'Report';
    }
  };

  const groupReportsByType = (reportsToGroup: Report[]) => {
    const grouped: Record<string, Report[]> = {
      lab: [],
      imaging: [],
      general: []
    };

    reportsToGroup.forEach(report => {
      const type = report.report_type || 'general';
      if (type in grouped) {
        grouped[type].push(report);
      }
    });

    return grouped;
  };

  const getReportTypeColor = (type: string) => {
    switch (type) {
      case 'lab':
        return 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-700';
      case 'imaging':
        return 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-700';
      case 'general':
        return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700';
      default:
        return 'bg-slate-100 dark:bg-slate-900/40 text-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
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
        return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 border-green-200 dark:border-green-700';
      case 'processing':
        return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-700';
      default:
        return 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-600';
    }
  };

  const deleteReport = async (reportId: string) => {
    if (!confirm('Are you sure you want to delete this report?')) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${reportId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const debugInfo = data.report_status ? `\nStatus: ${data.report_status}\nType: ${data.report_type}` : '';
        throw new Error((data.error || 'Failed to delete report') + debugInfo);
      }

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

  const memberReports = selectedMemberId
    ? reports.filter(r => r.family_member_id === selectedMemberId)
    : reports;

  const filteredReports = memberReports
    .filter(r => filterStatus === 'all' || r.status === filterStatus)
    .filter(r => filterType === 'all' || (r as any).report_type === filterType);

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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
                <FileText className="h-10 w-10 text-indigo-600" />
                Medical Reports
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Manage and analyze medical documents for your family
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
        </div>

        {/* Control Panel Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-slate-700 mb-8">
          {/* Family Member Selector */}
          {familyMembers.length > 0 && (
            <div className="mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Viewing Reports For:
              </p>
              <div className="relative inline-block w-full md:w-72">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-lg flex items-center justify-between hover:border-indigo-500 dark:hover:border-indigo-400 transition text-slate-900 dark:text-white font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <User className="h-5 w-5 text-indigo-600" />
                    {selectedMember?.name || 'Select Member'}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isDropdownOpen && (
                  <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-lg shadow-lg">
                    {familyMembers.map((member) => (
                      <button
                        key={member.id}
                        onClick={() => handleSelectMember(member)}
                        className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition first:rounded-t-[calc(0.5rem-2px)] last:rounded-b-[calc(0.5rem-2px)] ${
                          selectedMemberId === member.id
                            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <User className="h-4 w-4" />
                        <div>
                          <p className="font-medium">{member.name}</p>
                          {member.is_primary && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">You</p>
                          )}
                        </div>
                        {selectedMemberId === member.id && (
                          <CheckCircle className="h-4 w-4 ml-auto text-indigo-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}


          {/* Report Type Filter */}
          {memberReports.length > 0 && (
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter by Type:
              </p>
              <div className="flex flex-wrap gap-2 sm:flex-row">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                    filterType === 'all'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterType('lab')}
                  className={`inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                    filterType === 'lab'
                      ? 'bg-purple-600 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Beaker className="h-4 w-4" />
                  <span className="hidden sm:inline">Lab</span> ({memberReports.filter(r => (r as any).report_type === 'lab').length})
                </button>
                <button
                  onClick={() => setFilterType('imaging')}
                  className={`inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                    filterType === 'imaging'
                      ? 'bg-orange-600 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <ImageIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">Scans</span> ({memberReports.filter(r => (r as any).report_type === 'imaging').length})
                </button>
                <button
                  onClick={() => setFilterType('general')}
                  className={`inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                    filterType === 'general'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <FileStack className="h-4 w-4" />
                  <span className="hidden sm:inline">Prescription</span> ({memberReports.filter(r => (r as any).report_type === 'general').length})
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats Section */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            📊 Quick Stats
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800 shadow-md hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">Total Reports</p>
                  <p className="text-4xl font-bold text-blue-900 dark:text-blue-100">{memberReports.length}</p>
                </div>
                <div className="text-5xl opacity-20">📄</div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-900/20 rounded-2xl p-6 border border-green-200 dark:border-green-800 shadow-md hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Completed</p>
                  <p className="text-4xl font-bold text-green-900 dark:text-green-100">{memberReports.filter(r => r.status === 'completed').length}</p>
                </div>
                <div className="text-5xl opacity-20">✅</div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800 shadow-md hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-300 mb-1">Processing</p>
                  <p className="text-4xl font-bold text-amber-900 dark:text-amber-100">{memberReports.filter(r => r.status === 'processing').length}</p>
                </div>
                <div className="text-5xl opacity-20">⚙️</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quota Indicator */}
        <div className="mb-8 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/10 dark:to-blue-900/10 rounded-2xl p-6 border border-indigo-200 dark:border-indigo-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            💰 Usage & Cost
          </h3>
          <QuotaIndicator />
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
            <div className="mb-6 flex flex-col sm:flex-row gap-3 flex-wrap">
              <button
                onClick={() => setFilterStatus('all')}
                className={`inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                  filterStatus === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Filter className="h-4 w-4" />
                <span className="hidden sm:inline">All</span> ({memberReports.length})
              </button>
              <button
                onClick={() => setFilterStatus('completed')}
                className={`inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                  filterStatus === 'completed'
                    ? 'bg-green-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <CheckCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Completed</span> ({memberReports.filter(r => r.status === 'completed').length})
              </button>
              <button
                onClick={() => setFilterStatus('processing')}
                className={`inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-lg font-semibold transition min-h-10 sm:min-h-11 ${
                  filterStatus === 'processing'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span className="hidden sm:inline">Processing</span> ({memberReports.filter(r => r.status === 'processing').length})
              </button>
            </div>

            {/* No results state */}
            {filteredReports.length === 0 && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl border-2 border-dashed border-amber-200 dark:border-amber-800 p-12 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">No Reports Found</h2>
                <p className="text-slate-600 dark:text-slate-400 text-lg mb-6">
                  {filterType !== 'all' && `No ${filterType === 'lab' ? 'Lab' : filterType === 'imaging' ? 'Scan' : 'Prescription'} reports found. `}
                  {filterStatus !== 'all' && `Try changing your filters to view reports.`}
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => { setFilterType('all'); setFilterStatus('all'); }}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
                  >
                    Clear Filters
                  </button>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white font-semibold rounded-lg transition"
                  >
                    Upload Report
                  </button>
                </div>
              </div>
            )}

            {/* Reports Organized by Type */}
            {filteredReports.length > 0 && (() => {
              const groupedReports = groupReportsByType(filteredReports);
              const typeSections = [
                { key: 'lab', label: 'Lab Tests', icon: Beaker, color: 'purple' },
                { key: 'imaging', label: 'Scans', icon: ImageIcon, color: 'orange' },
                { key: 'general', label: 'Prescriptions', icon: FileStack, color: 'blue' }
              ];

              return (
                <div className="space-y-12">
                  {typeSections.map(section => {
                    const sectionReports = groupedReports[section.key as keyof typeof groupedReports];
                    if (sectionReports.length === 0) return null;

                    return (
                      <div key={section.key}>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                          {React.createElement(section.icon, { className: 'h-6 w-6' })}
                          {section.label}
                          <span className={`text-base px-3 py-1 rounded-full font-semibold text-white ${
                            section.color === 'purple' ? 'bg-purple-600' :
                            section.color === 'orange' ? 'bg-orange-600' :
                            'bg-blue-600'
                          }`}>
                            {sectionReports.length}
                          </span>
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {sectionReports.map(report => (
                <div
                  key={report.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 group"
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
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedReportForSharing(report);
                          setShowSharingModal(true);
                        }}
                        className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                        title="Share with doctor"
                      >
                        <Share2 className="h-5 w-5" />
                      </button>
                      {(report.status !== 'completed' || report.report_type === 'general') && (
                        <button
                          onClick={() => deleteReport(report.id)}
                          className="px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg transition text-xs font-semibold flex items-center gap-1"
                          title={
                            report.status === 'processing' ? 'Cancel processing & delete' :
                            report.status === 'failed' ? 'Delete failed report' :
                            report.report_type === 'general' ? 'Delete prescription' :
                            'Delete unprocessed report'
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Status & Type Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(report.status)}`}>
                      {getStatusIcon(report.status)}
                      <span>{report.status.charAt(0).toUpperCase() + report.status.slice(1)}</span>
                    </div>
                    {report.report_type && (
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border ${getReportTypeColor(report.report_type)}`}>
                        {getReportTypeIcon(report.report_type)}
                        <span>{getReportTypeLabel(report.report_type)}</span>
                      </div>
                    )}
                  </div>

                  {/* Findings */}
                  {report.findings_count > 0 && (
                    <div className="mb-5 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-800 dark:text-blue-300 flex items-center gap-2">
                        <span className="text-lg">🔍</span>
                        <span><span className="font-bold">{report.findings_count}</span> findings detected</span>
                      </p>
                    </div>
                  )}

                  {/* Action Button */}
                  {report.status === 'completed' && (
                    <Link
                      href={`/reports/${report.id}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold rounded-lg transition"
                    >
                      {report.report_type === 'general' ? 'View Document' : 'View Analysis'}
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
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </>
        )}
      </div>

      {/* Upload Modal */}
      <ReportUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={handleUploadSuccess}
      />

      {/* Sharing Modal */}
      {selectedReportForSharing && (
        <ReportSharingModal
          reportId={selectedReportForSharing.id}
          reportName={selectedReportForSharing.filename}
          token={token || ''}
          onClose={() => {
            setShowSharingModal(false);
            setSelectedReportForSharing(null);
          }}
        />
      )}
    </div>
  );
}
