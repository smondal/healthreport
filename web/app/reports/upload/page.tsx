'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function ReportUploadPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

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
    if (!selectedFile) return;

    alert('Report upload functionality will be implemented in Phase 2');
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <nav className="bg-white dark:bg-slate-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/dashboard" className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            MedLens
          </Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Upload Medical Report</h1>

        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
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
                Drop your file here
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                or click to select a file
              </p>

              <input
                type="file"
                onChange={handleChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
              />

              <button
                type="button"
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
              >
                Select File
              </button>
            </div>

            {/* Selected file display */}
            {selectedFile && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-sm text-slate-600 dark:text-slate-400">Selected File:</p>
                <p className="font-semibold text-green-700 dark:text-green-400">{selectedFile.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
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
              disabled={!selectedFile}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition"
            >
              Upload & Analyze
            </button>

            {/* Back link */}
            <div className="text-center">
              <Link href="/reports" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                ← Back to Reports
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
