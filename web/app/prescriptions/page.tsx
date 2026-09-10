'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Header from '@/app/components/Header';
import PrescriptionsByDoctor from '@/app/components/PrescriptionsByDoctor';
import ReportUploadModal from '@/app/components/ReportUploadModal';
import { FileText, Plus } from 'lucide-react';

export default function PrescriptionsPage() {
  const { token, isAuthenticated, isInitialized } = useAuth();
  const router = useRouter();
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    // Wait for auth to initialize, then check if authenticated
    if (isInitialized && !isAuthenticated) {
      router.push('/');
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized) return <div className="text-center py-8">Loading...</div>;

  if (!isAuthenticated || !token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">Please login to view prescriptions</p>
        </div>
      </div>
    );
  }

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
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="h-5 w-5" />
              Upload Prescription
            </button>
          </div>
          <p className="text-gray-600">
            View all your prescriptions organized by doctor
          </p>
        </div>

        {/* Prescriptions Component */}
        <PrescriptionsByDoctor token={token} />

        {/* Upload Modal */}
        <ReportUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            // Optionally refresh the prescriptions list
            window.location.reload();
          }}
        />
      </div>
    </div>
  );
}
