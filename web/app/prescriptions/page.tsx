'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import PrescriptionsByDoctor from '@/app/components/PrescriptionsByDoctor';
import { FileText, Plus } from 'lucide-react';
import Link from 'next/link';

export default function PrescriptionsPage() {
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('auth_token');
    if (!stored) {
      router.push('/');
      return;
    }
    setToken(stored);
  }, [router]);

  if (!token) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Prescriptions</h1>
            </div>
            <Link
              href="/reports/upload"
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="h-5 w-5" />
              Upload Prescription
            </Link>
          </div>
          <p className="text-gray-600">
            View all your prescriptions organized by doctor
          </p>
        </div>

        {/* Prescriptions Component */}
        <PrescriptionsByDoctor token={token} />
      </div>
    </div>
  );
}
