'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import FamilyMemberSelector from '@/app/components/FamilyMemberSelector';

interface UploadStatus {
  state: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress?: number;
  reportId?: string;
  error?: string;
  skipAiAnalysis?: boolean;
}

export default function ReportUploadPage() {
  const { t } = useTranslations();
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFamilyMemberId, setSelectedFamilyMemberId] = useState<string>('');
  const [status, setStatus] = useState<UploadStatus>({ state: 'idle' });
  const [findings, setFindings] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Poll for async processing status
  useEffect(() => {
    if (status.state !== 'processing' || !status.reportId) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${status.reportId}/status`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch status');

        const data = await response.json();
        setStatus(prev => ({
          ...prev,
          progress: data.progress_percent,
          skipAiAnalysis: data.skip_ai_analysis
        }));

        if (data.status === 'completed') {
          setStatus({ state: 'completed', reportId: status.reportId });
          // Fetch full dashboard data
          const dashboardRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${status.reportId}/dashboard`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (dashboardRes.ok) {
            setFindings(await dashboardRes.json());
          }
          // Redirect after 2 seconds
          setTimeout(() => router.push(`/reports/${status.reportId}`), 2000);
        } else if (data.status === 'failed') {
          setStatus({ state: 'error', error: data.error || 'Processing failed' });
        }
      } catch (err) {
        console.error('Status polling error:', err);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [status.state, status.reportId, token]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    if (!selectedFile) {
      setStatus({ state: 'error', error: 'Please select a file' });
      return;
    }

    if (!selectedFamilyMemberId) {
      setStatus({ state: 'error', error: 'Please select a family member' });
      return;
    }

    if (!token) {
      setStatus({ state: 'error', error: 'Authentication token missing. Please log in again' });
      return;
    }

    try {
      setStatus({ state: 'uploading' });

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('family_member_id', selectedFamilyMemberId);

      console.log('Uploading report...', {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type,
        familyMemberId: selectedFamilyMemberId
      });

      // Additional file validation
      const supportedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!supportedTypes.includes(selectedFile.type)) {
        throw new Error(`Invalid file type: ${selectedFile.type}. Supported: PDF, JPG, PNG`);
      }

      if (selectedFile.size > 50 * 1024 * 1024) {
        throw new Error('File is too large (max 50MB)');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        // Handle specific error messages
        if (data.error === 'family_member_id is required') {
          throw new Error('Please select a family member before uploading');
        }
        if (data.error === 'Family member not found') {
          throw new Error('Selected family member not found. Please refresh and try again');
        }
        if (data.error === 'Invalid file type') {
          throw new Error('File format not supported. Use PDF, JPG, or PNG');
        }
        if (data.error === 'Duplicate report detected') {
          throw new Error(`This file was already uploaded on ${data.message}. Please use a different file.`);
        }

        const errorMsg = data.error || data.message || `Upload failed (${response.status})`;
        console.error('Upload error:', errorMsg, data);
        throw new Error(errorMsg);
      }

      console.log('Upload response:', data);

      if (data.status === 'completed') {
        // Sync processing complete
        setStatus({ state: 'completed', reportId: data.id });
        setFindings(data);
        setTimeout(() => router.push(`/reports/${data.id}`), 2000);
      } else if (data.status === 'processing') {
        // Async processing started
        setStatus({ state: 'processing', reportId: data.id, progress: 10 });
      } else {
        throw new Error('Unexpected response from server');
      }
    } catch (err: any) {
      console.error('Upload error caught:', err);
      setStatus({
        state: 'error',
        error: err.message || 'An error occurred during upload'
      });
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <nav className="bg-white dark:bg-slate-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/dashboard" className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {t('rxanalyze')}
          </Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">{t('uploadReport')}</h1>

        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 relative">
          {/* Upload form */}
          {status.state === 'idle' || status.state === 'uploading' ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Family Member Selector */}
              <div className="relative z-10">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Whose report is this? *
                </label>
                <FamilyMemberSelector
                  selectedMemberId={selectedFamilyMemberId}
                  onSelectMember={setSelectedFamilyMemberId}
                  showAddButton={true}
                />
              </div>

              {/* Drag and drop area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative rounded-lg border-2 border-dashed p-8 text-center transition ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
              >
                <div className="text-4xl mb-3">📤</div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {t('dragDropFile')}
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  {t('orClickBrowse')}
                </p>

                <input
                  type="file"
                  onChange={handleChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  disabled={status.state === 'uploading'}
                  className="absolute inset-0 w-full h-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />

                <button
                  type="button"
                  disabled={status.state === 'uploading'}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-semibold transition"
                >
                  {status.state === 'uploading' ? t('processingReport') : t('selectFile')}
                </button>
              </div>

              {/* Selected file display */}
              {selectedFile && status.state === 'idle' && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Selected File:</p>
                  <p className="font-semibold text-green-700 dark:text-green-400">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}

              {/* Upload progress */}
              {status.state === 'uploading' && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-400 mb-2">Uploading...</p>
                  <div className="w-full bg-blue-200 dark:bg-blue-900 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full animate-pulse w-1/3"></div>
                  </div>
                </div>
              )}

              {/* File requirements */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="font-semibold text-blue-900 dark:text-blue-400 mb-2">Supported Formats:</p>
                <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                  <li>✓ PDF (.pdf)</li>
                  <li>✓ JPEG (.jpg, .jpeg)</li>
                  <li>✓ PNG (.png)</li>
                  <li>✓ Maximum file size: 50 MB</li>
                </ul>
              </div>

              {/* Medical disclaimer */}
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  ⚠️ By uploading, you confirm this is your medical report and you consent to AI analysis.
                  This analysis is not a diagnosis.
                </p>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={!selectedFile || !selectedFamilyMemberId || status.state === 'uploading'}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition"
              >
                {t('uploadNow')}
              </button>

              {/* Back link */}
              <div className="text-center">
                <Link href="/reports" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  ← {t('back')}
                </Link>
              </div>
            </form>
          ) : null}

          {/* Processing status */}
          {status.state === 'processing' && (
            <div className="space-y-6">
              <div className="p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-center">
                <div className="text-4xl mb-4 animate-spin">⚙️</div>
                <h2 className="text-xl font-bold text-blue-900 dark:text-blue-400 mb-2">
                  Processing Your Report
                </h2>
                <p className="text-sm text-blue-800 dark:text-blue-300 mb-4">
                  {status.skipAiAnalysis ? 'Saving your prescription...' : 'Analyzing medical data using AI...'}
                </p>
                <div className="w-full bg-blue-200 dark:bg-blue-900 rounded-full h-3 max-w-xs mx-auto">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${status.progress || 10}%` }}
                  ></div>
                </div>
                <p className="text-xs text-blue-700 dark:text-blue-400 mt-2">
                  {status.progress || 10}% Complete
                </p>
              </div>
            </div>
          )}

          {/* Completed status */}
          {status.state === 'completed' && (
            <div className="space-y-6">
              <div className="p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-center">
                <div className="text-4xl mb-4">✅</div>
                <h2 className="text-xl font-bold text-green-900 dark:text-green-400 mb-2">
                  Report Processed Successfully!
                </h2>
                <p className="text-sm text-green-800 dark:text-green-300">
                  {status.skipAiAnalysis ? 'Your prescription has been saved. Redirecting...' : 'Your report has been analyzed. Redirecting...'}
                </p>
              </div>
            </div>
          )}

          {/* Error status */}
          {status.state === 'error' && (
            <div className="space-y-6">
              <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="text-4xl mb-4">❌</div>
                <h2 className="text-xl font-bold text-red-900 dark:text-red-400 mb-2">
                  {t('uploadError')}
                </h2>
                <p className="text-sm text-red-800 dark:text-red-300 mb-4">
                  {status.error}
                </p>
                <button
                  onClick={() => {
                    setStatus({ state: 'idle' });
                    setSelectedFile(null);
                  }}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition"
                >
                  {t('back')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
