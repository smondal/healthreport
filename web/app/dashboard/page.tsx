'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import Link from 'next/link';
import LanguageSelector from '@/app/components/LanguageSelector';
import { User, LogOut, Upload, FileText, TrendingUp, Utensils, Stethoscope, ArrowRight, CheckCircle, Clock, Lightbulb, AlertCircle, Award, Zap, Sparkles, Heart } from 'lucide-react';

interface UserStats {
  reportsCount: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, token } = useAuth();
  const { t } = useTranslations();
  const [stats, setStats] = useState<UserStats>({ reportsCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (token && isAuthenticated) {
      fetchStats();
    }
  }, [token, isAuthenticated]);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats({ reportsCount: Array.isArray(data) ? data.length : 0 });
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-10 w-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">HR</span>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">HealthReport</h1>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <Link
              href="/profile"
              className="hidden sm:flex items-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Profile & Settings"
            >
              <User className="h-5 w-5" />
              <span>Profile</span>
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 dark:from-indigo-900 dark:via-blue-900 dark:to-cyan-900 rounded-2xl shadow-lg p-8 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-3">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-lg text-white/90 mb-6 max-w-2xl">
              Your health dashboard is ready. Track your medical reports, get personalized recommendations, and find the right doctors for your needs.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/reports/upload"
                className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-slate-100 transition shadow-lg"
              >
                <Upload className="h-5 w-5" />
                Upload New Report
              </Link>
              <Link
                href="/reports"
                className="flex items-center gap-2 px-6 py-3 bg-white/20 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/30 transition"
              >
                <FileText className="h-5 w-5" />
                View All Reports
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">Medical Reports</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">
                  {loading ? '...' : stats.reportsCount}
                </p>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg">
                <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">Available Doctors</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">5+</p>
              </div>
              <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-lg">
                <Stethoscope className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">Health Profile</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">Active</p>
              </div>
              <div className="bg-purple-100 dark:bg-purple-900/30 p-4 rounded-lg">
                <CheckCircle className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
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

        {/* Main Features Grid */}
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Explore Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Health Recommendations Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-indigo-500 dark:hover:border-indigo-400">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Get Recommendations</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  View AI-powered health recommendations and personalized insights from your reports
                </p>
                <div className="flex items-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Recommendations <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* View Reports Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Your Reports</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  View all your uploaded reports and detailed health analysis
                </p>
                <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Reports <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Health Trends Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-green-500 dark:hover:border-green-400">
                <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Health Trends</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Track your health metrics over time and visualize trends
                </p>
                <div className="flex items-center text-green-600 dark:text-green-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Trends <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Diet Plan Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-orange-500 dark:hover:border-orange-400">
                <div className="bg-orange-100 dark:bg-orange-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Utensils className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Diet Plans</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Get personalized nutrition recommendations based on your health
                </p>
                <div className="flex items-center text-orange-600 dark:text-orange-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Plans <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Find Doctors Card */}
            <Link href="/doctors" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-red-500 dark:hover:border-red-400">
                <div className="bg-red-100 dark:bg-red-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Find Doctors</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Discover specialists based on your health condition and location
                </p>
                <div className="flex items-center text-red-600 dark:text-red-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Find Now <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Profile Card */}
            <Link href="/profile" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-violet-500 dark:hover:border-violet-400">
                <div className="bg-violet-100 dark:bg-violet-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <User className="h-6 w-6 text-violet-600 dark:text-violet-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">My Profile</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Manage your personal health information and preferences
                </p>
                <div className="flex items-center text-violet-600 dark:text-violet-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Edit Profile <ArrowRight className="h-4 w-4 ml-1" />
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

        {/* Health Stats Summary */}
        <div className="mt-8 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 rounded-xl p-8 border border-slate-200 dark:border-slate-600">
          <div className="flex items-center gap-3 mb-6">
            <Heart className="h-8 w-8 text-red-500" />
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Your Health Overview</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Stat 1 */}
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">{stats.reportsCount}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Medical Reports Uploaded</p>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">Ready for analysis</p>
            </div>

            {/* Stat 2 */}
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">5+</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Specialist Doctors</p>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">Available to consult</p>
            </div>

            {/* Stat 3 */}
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">10+</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Medical Specialties</p>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">To explore</p>
            </div>
          </div>

          <p className="text-slate-600 dark:text-slate-300 mb-4">
            You're on track with your health journey. Continue uploading reports to get personalized insights and recommendations from our AI-powered system.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/reports"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all"
            >
              <FileText className="h-5 w-5" />
              View All Reports
            </Link>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all"
            >
              <Stethoscope className="h-5 w-5" />
              Find Doctors
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-8 text-slate-600 dark:text-slate-400 text-sm">
          <p>HealthReport © 2026 | Your health, our priority</p>
          <p className="mt-2">Questions? Contact our support team</p>
        </div>
      </div>
    </div>
  );
}
