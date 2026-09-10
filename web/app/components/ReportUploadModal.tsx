'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { X, Upload, CheckCircle, AlertCircle, Beaker, ImageIcon, FileStack } from 'lucide-react';
import FamilyMemberSelector from './FamilyMemberSelector';

interface UploadStatus {
  state: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress?: number;
  reportId?: string;
  error?: string;
  skipAiAnalysis?: boolean;
}

interface ReportUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (reportId: string) => void;
}

export default function ReportUploadModal({ isOpen, onClose, onSuccess }: ReportUploadModalProps) {
  const router = useRouter();
  const { token } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFamilyMemberId, setSelectedFamilyMemberId] = useState<string>('');
  const [selectedReportType, setSelectedReportType] = useState<string>('');
  const [enableAiAnalysis, setEnableAiAnalysis] = useState(false);
  const [doctorName, setDoctorName] = useState<string>('');
  const [doctorPhone, setDoctorPhone] = useState<string>('');
  const [doctorClinic, setDoctorClinic] = useState<string>('');
  const [status, setStatus] = useState<UploadStatus>({ state: 'idle' });
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Reset modal state when it opens
  useEffect(() => {
    if (isOpen) {
      console.log('Modal opened, resetting state');
      setSelectedFile(null);
      setSelectedReportType('');
      setEnableAiAnalysis(false);
      setDoctorName('');
      setDoctorPhone('');
      setDoctorClinic('');
      setStatus({ state: 'idle' });
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen]);

  // Reset AI analysis checkbox when report type changes
  useEffect(() => {
    if (selectedReportType === 'general') {
      setEnableAiAnalysis(false);
    }
  }, [selectedReportType]);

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
          // Keep skipAiAnalysis from previous state, update only if data has it
          skipAiAnalysis: data.skip_ai_analysis !== undefined ? data.skip_ai_analysis : prev.skipAiAnalysis
        }));

        if (data.status === 'completed') {
          setStatus({ state: 'completed', reportId: status.reportId });
          if (status.reportId) {
            onSuccess?.(status.reportId);
          }
          setTimeout(() => onClose(), 2000);
        } else if (data.status === 'failed') {
          setStatus({ state: 'error', error: data.error || 'Processing failed' });
        }
      } catch (err) {
        console.error('Status polling error:', err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [status.state, status.reportId, token, onClose, onSuccess]);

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
    console.log('handleChange called, files:', e.target.files?.length);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      console.log('✅ File selected:', { name: file.name, size: file.size, type: file.type });
      setSelectedFile(file);
    } else {
      console.warn('❌ No file detected in handleChange');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('Submit handler called', {
      selectedFile: selectedFile?.name,
      selectedFamilyMemberId,
      token: token ? 'present' : 'missing'
    });

    if (!selectedFile) {
      const msg = 'Please select a file';
      console.error(msg);
      setStatus({ state: 'error', error: msg });
      return;
    }

    if (!selectedFamilyMemberId) {
      const msg = 'Please select a family member';
      console.error(msg);
      setStatus({ state: 'error', error: msg });
      return;
    }

    if (!token) {
      const msg = 'Authentication token missing';
      console.error(msg);
      setStatus({ state: 'error', error: msg });
      return;
    }

    try {
      setStatus({ state: 'uploading' });

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('family_member_id', selectedFamilyMemberId);
      if (selectedReportType) {
        formData.append('report_type', selectedReportType);
      }

      // Add doctor information (for prescriptions)
      if (doctorName) {
        formData.append('doctor_name', doctorName);
      }
      if (doctorPhone) {
        formData.append('doctor_phone', doctorPhone);
      }
      if (doctorClinic) {
        formData.append('doctor_clinic', doctorClinic);
      }

      // Add skip_ai_analysis flag
      // For prescriptions (general), always skip AI
      // For lab/imaging, skip only if user didn't enable it
      const isPrescription = selectedReportType === 'general';
      const shouldSkipAi = isPrescription || !enableAiAnalysis;
      if (shouldSkipAi) {
        formData.append('skip_ai_analysis', 'true');
      }

      console.log('Uploading report:', {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        familyMemberId: selectedFamilyMemberId,
        reportType: selectedReportType || 'auto-detect',
        skipAiAnalysis: shouldSkipAi,
        enableAiAnalysis: enableAiAnalysis
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      const data = await response.json();
      console.log('Upload response:', { status: response.status, data });

      if (!response.ok) {
        const errorMsg = data.error || data.message || `Upload failed (${response.status})`;
        console.error('Upload error:', errorMsg, data);
        throw new Error(errorMsg);
      }

      if (data.status === 'processing') {
        // Determine if AI was skipped
        const isPrescription = selectedReportType === 'general';
        const skippedAi = isPrescription || !enableAiAnalysis;
        setStatus({
          state: 'processing',
          reportId: data.id,
          progress: 10,
          skipAiAnalysis: skippedAi
        });
      } else {
        throw new Error('Unexpected response from server');
      }
    } catch (err: any) {
      console.error('Upload catch error:', err);
      setStatus({
        state: 'error',
        error: err.message || 'An error occurred during upload'
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto scale-95 sm:scale-100 transform transition-transform duration-200 ease-out">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Upload Report</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
          >
            <X className="h-6 w-6 text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Family Member Selector - OUTSIDE form to prevent accidental submissions */}
          {(status.state === 'idle' || status.state === 'uploading') && (
            <div className="z-50">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Whose report? *
              </label>
              <FamilyMemberSelector
                selectedMemberId={selectedFamilyMemberId}
                onSelectMember={setSelectedFamilyMemberId}
                showAddButton={false}
              />
              {!selectedFamilyMemberId && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  👆 Please select a family member before uploading
                </p>
              )}
            </div>
          )}

          {(status.state === 'idle' || status.state === 'uploading') && (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Report Type Selector - Optional */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Report Type <span className="text-slate-500">(Optional - we'll auto-detect if not selected)</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReportType('lab')}
                    className={`p-3 rounded-lg font-semibold transition flex flex-col items-center gap-1 ${
                      selectedReportType === 'lab'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    <Beaker className="h-5 w-5" />
                    <span className="text-xs">Lab Test</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedReportType('imaging')}
                    className={`p-3 rounded-lg font-semibold transition flex flex-col items-center gap-1 ${
                      selectedReportType === 'imaging'
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    <ImageIcon className="h-5 w-5" />
                    <span className="text-xs">Scans</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedReportType('general')}
                    className={`p-3 rounded-lg font-semibold transition flex flex-col items-center gap-1 ${
                      selectedReportType === 'general'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    <FileStack className="h-5 w-5" />
                    <span className="text-xs">Prescription</span>
                  </button>
                </div>
              </div>

              {/* Drag and Drop Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => {
                  console.log('Drag/drop area clicked, fileInputRef:', !!fileInputRef.current);
                  fileInputRef.current?.click();
                }}
                className={`rounded-lg border-2 border-dashed p-4 text-center transition cursor-pointer ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                    : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400'
                }`}
              >
                <div className="text-3xl mb-2">📤</div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  Drag & Drop
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                  or click to browse
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  disabled={status.state === 'uploading'}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={status.state === 'uploading'}
                  onClick={(e) => {
                    e.preventDefault();
                    console.log('Select File button clicked, fileInputRef:', !!fileInputRef.current);
                    fileInputRef.current?.click();
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-semibold transition text-xs"
                >
                  {status.state === 'uploading' ? 'Uploading...' : 'Select File'}
                </button>
              </div>

              {/* Selected File Display */}
              {selectedFile && status.state === 'idle' && (
                <div className="p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-xs text-slate-600 dark:text-slate-400">Selected:</p>
                  <p className="font-semibold text-green-700 dark:text-green-400 text-xs truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}

              {/* Doctor Information - Available for all report types */}
              <div className="space-y-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg">
                <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-400 mb-2">
                  👨‍⚕️ Doctor/Lab Information (Optional)
                </p>
                <p className="text-xs text-indigo-700 dark:text-indigo-300 mb-2">
                  💡 Save doctor/lab details to easily search and share with other doctors
                </p>

                <input
                  type="text"
                  placeholder="Doctor/Lab Name (e.g., Dr. Rajesh Kumar / Apollo Diagnostics)"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-indigo-200 dark:border-indigo-700 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
                />

                <input
                  type="tel"
                  placeholder="Phone Number (e.g., +91-9876543210)"
                  value={doctorPhone}
                  onChange={(e) => setDoctorPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-indigo-200 dark:border-indigo-700 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
                />

                <input
                  type="text"
                  placeholder="Clinic/Hospital/Lab Name"
                  value={doctorClinic}
                  onChange={(e) => setDoctorClinic(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-indigo-200 dark:border-indigo-700 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
                />
              </div>

              {/* Supported Formats */}
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-xs font-semibold text-blue-900 dark:text-blue-400">✓ PDF, JPG, PNG (Max 50MB)</p>
              </div>

              {/* AI Analysis Checkbox - for Lab and Imaging */}
              {(selectedReportType === 'lab' || selectedReportType === 'imaging') && (
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableAiAnalysis}
                      onChange={(e) => setEnableAiAnalysis(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <div>
                      <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-300">
                        🤖 Analyze with AI
                      </p>
                      <p className="text-xs text-indigo-800 dark:text-indigo-400">
                        {enableAiAnalysis
                          ? 'This report will be analyzed by AI (~$0.03-0.05)'
                          : 'Store without analysis (free)'
                        }
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {selectedReportType === 'general' && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-xs font-semibold text-green-900 dark:text-green-400">
                    ✓ No Analysis Cost
                  </p>
                  <p className="text-xs text-green-800 dark:text-green-300">
                    Prescriptions are stored without AI analysis
                  </p>
                </div>
              )}

              {/* Upload Button */}
              <button
                type="submit"
                disabled={!selectedFile || !selectedFamilyMemberId || status.state === 'uploading'}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition text-sm"
              >
                {status.state === 'uploading' ? 'Uploading...' : 'Upload Now'}
              </button>
            </form>
          )}

          {/* Processing State */}
          {status.state === 'processing' && (
            <div className="space-y-4 text-center py-6">
              <div className="text-5xl animate-spin">⚙️</div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Processing Report
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  {status.skipAiAnalysis ? 'Saving report...' : 'Analyzing with AI...'}
                </p>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all"
                    style={{ width: `${status.progress || 10}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {status.progress || 10}%
                </p>
              </div>
            </div>
          )}

          {/* Completed State */}
          {status.state === 'completed' && (
            <div className="space-y-4 text-center py-6">
              <div className="text-5xl">✅</div>
              <div>
                <h3 className="text-lg font-bold text-green-600 dark:text-green-400 mb-2">
                  Success!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {status.skipAiAnalysis ? 'Report uploaded' : 'Report uploaded and analyzed'}
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {status.state === 'error' && (
            <div className="space-y-3">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex gap-2">
                  <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-red-900 dark:text-red-300">Error</p>
                    <p className="text-xs text-red-800 dark:text-red-300 mt-0.5 break-words">
                      {status.error}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setStatus({ state: 'idle' });
                  setSelectedFile(null);
                }}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition text-xs"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
