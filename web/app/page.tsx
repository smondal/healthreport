'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      <nav className="flex justify-between items-center p-6 bg-white dark:bg-slate-800 shadow">
        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">HealthReport</div>
        <div className="flex gap-4">
          <Link href="/login" className="px-4 py-2 hover:text-indigo-600 dark:hover:text-indigo-400">
            Login
          </Link>
          <Link
            href="/signup"
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Understand Your Medical Reports with AI
          </h1>

          <p className="text-xl text-slate-600 dark:text-slate-300 mb-4">
            Upload your medical reports and get AI-powered insights about your health.
            Discover what your tests mean and find specialists near you.
          </p>

          <p className="text-sm text-amber-600 dark:text-amber-400 mb-8 italic bg-amber-50 dark:bg-amber-900/20 p-4 rounded">
            ⚠️ Important: This AI analysis is not a medical diagnosis and does not replace
            consultation with qualified healthcare professionals.
          </p>

          <div className="flex gap-4 justify-center mb-12">
            <Link
              href="/signup"
              className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
            >
              Get Started
            </Link>
            <Link
              href="#"
              className="px-8 py-3 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-semibold"
            >
              Learn More
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white dark:bg-slate-700 p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-4xl mb-3">📤</div>
              <h3 className="font-bold text-lg mb-2">Upload Reports</h3>
              {/* Updated copy: Emphasizes intelligent analysis and personalized recommendations */}
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Share your medical documents for intelligent analysis and personalized recommendations
              </p>
            </div>

            <div className="bg-white dark:bg-slate-700 p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-4xl mb-3">🤖</div>
              <h3 className="font-bold text-lg mb-2">AI Analysis</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Get detailed explanations of your medical findings
              </p>
            </div>

            <div className="bg-white dark:bg-slate-700 p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-4xl mb-3">👨‍⚕️</div>
              <h3 className="font-bold text-lg mb-2">Find Doctors</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Discover specialists based on your health needs
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
