'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import Link from 'next/link';
import ReportUploadModal from '@/app/components/ReportUploadModal';
import { RecentReportCard } from '@/app/components/RecentReportCard';
import { useAuthInit } from '@/lib/useAuthInit';
import { User, LogOut, Upload, FileText, TrendingUp, Utensils, Stethoscope, ArrowRight, CheckCircle, Clock, Lightbulb, AlertCircle, Award, Zap, Sparkles, Heart, Clipboard } from 'lucide-react';
import Header from '@/app/components/Header';

interface UserStats {
  reportsCount: number;
  doctorCount: number;
  familyMembersCount: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, token } = useAuth();
  const { isReady, isAuthenticated } = useAuthInit();
  const { t } = useTranslations();
  const [stats, setStats] = useState<UserStats>({ reportsCount: 0, doctorCount: 0, familyMembersCount: 0 });
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    if (token && isAuthenticated) {
      fetchStats();
    }
  }, [token, isAuthenticated]);

  const fetchStats = async () => {
    try {
      // Fetch reports
      const reportsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const reportsData = await reportsResponse.json();
      const reportsCount = Array.isArray(reportsData) ? reportsData.length : 0;

      // Fetch family members
      const familyResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/family-members`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const familyData = familyResponse.ok ? await familyResponse.json() : { family_members: [] };
      const familyMembersCount = (familyData.family_members || []).length;

      // Fetch doctors count
      const doctorsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/doctors`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const doctorsData = doctorsResponse.ok ? await doctorsResponse.json() : [];
      const doctorCount = Array.isArray(doctorsData) ? doctorsData.length : 0;

      setStats({ reportsCount, doctorCount, familyMembersCount });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setStats({ reportsCount: 0, doctorCount: 0, familyMembersCount: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Consistent Header */}
      <Header title="Welcome to HealthReport" description="Your health dashboard" />

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Section - Clean & Simple */}
        <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 dark:from-indigo-900 dark:via-blue-900 dark:to-cyan-900 rounded-2xl shadow-lg p-8 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-3">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-white/90 mb-6 max-w-2xl">
              Manage your medical reports and get personalized health insights.
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-slate-100 transition shadow-lg"
            >
              <Upload className="h-5 w-5" />
              Upload New Report
            </button>
          </div>
        </div>

        {/* Recent Report Card */}
        <RecentReportCard />

        {/* Quick Stats - Clean & Simple */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {/* Reports Card */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Reports Uploaded</p>
            <p className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {loading ? '...' : stats.reportsCount}
            </p>
          </div>

          {/* Doctors Card */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Available Doctors</p>
            <p className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {loading ? '...' : stats.doctorCount}
            </p>
          </div>

          {/* Family Members Card */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Family Members</p>
            <p className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {loading ? '...' : stats.familyMembersCount}
            </p>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-lg p-6">
          <div className="flex gap-3">
            <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900 dark:text-amber-300 mb-1">Medical Disclaimer</p>
              <p className="text-sm text-amber-800 dark:text-amber-300/90">
                This application provides health insights based on medical reports. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers for medical decisions.
              </p>
            </div>
          </div>
        </div>

        {/* Key Features Grid - No Duplicates */}
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Quick Access</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
            {/* Reports Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400 transform hover:-translate-y-1">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Reports</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  View and manage all your medical reports
                </p>
                <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Open <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Trends Card */}
            <Link href="/reports/trends" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-green-500 dark:hover:border-green-400 transform hover:-translate-y-1">
                <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Trends</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Track health metrics over time
                </p>
                <div className="flex items-center text-green-600 dark:text-green-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Diet Plans Card */}
            <Link href="/diet" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-orange-500 dark:hover:border-orange-400 transform hover:-translate-y-1">
                <div className="bg-orange-100 dark:bg-orange-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Utensils className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Diet Plans</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Get personalized nutrition plans
                </p>
                <div className="flex items-center text-orange-600 dark:text-orange-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Explore <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Doctors Card */}
            <Link href="/doctors" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-red-500 dark:hover:border-red-400 transform hover:-translate-y-1">
                <div className="bg-red-100 dark:bg-red-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Find Doctors</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Find specialists near you
                </p>
                <div className="flex items-center text-red-600 dark:text-red-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Search <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Recommendations Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-indigo-500 dark:hover:border-indigo-400 transform hover:-translate-y-1">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Recommendations</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Get personalized health recommendations
                </p>
                <div className="flex items-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Prescriptions Card */}
            <Link href="/prescriptions" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-purple-500 dark:hover:border-purple-400 transform hover:-translate-y-1">
                <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Clipboard className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Prescriptions</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  View prescriptions by doctor
                </p>
                <div className="flex items-center text-purple-600 dark:text-purple-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Browse <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Health Tips & Insights Section */}
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Health Tips & Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tip Card 1 */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl p-6 border-l-4 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="bg-blue-500 p-3 rounded-lg flex-shrink-0">
                  <Lightbulb className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Regular Health Check-ups</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">Schedule regular medical reports to monitor your health status and detect any potential issues early.</p>
                </div>
              </div>
            </div>

            {/* Tip Card 2 */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl p-6 border-l-4 border-green-500">
              <div className="flex items-start gap-4">
                <div className="bg-green-500 p-3 rounded-lg flex-shrink-0">
                  <Utensils className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Balanced Nutrition</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">Follow personalized diet plans recommended by our health experts based on your medical reports.</p>
                </div>
              </div>
            </div>

            {/* Tip Card 3 */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 rounded-xl p-6 border-l-4 border-orange-500">
              <div className="flex items-start gap-4">
                <div className="bg-orange-500 p-3 rounded-lg flex-shrink-0">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Stay Active</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">Regular exercise and physical activity help maintain optimal health and boost your immune system.</p>
                </div>
              </div>
            </div>

            {/* Tip Card 4 */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl p-6 border-l-4 border-purple-500">
              <div className="flex items-start gap-4">
                <div className="bg-purple-500 p-3 rounded-lg flex-shrink-0">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Consult Specialists</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">Use our doctor finder to consult with qualified specialists for personalized medical advice.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Upload Modal */}
      <ReportUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
      />
    </div>
  );
}
