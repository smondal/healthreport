'use client';

import React, { useState } from 'react';
import { Share2, Copy, Mail, MessageCircle, Link as LinkIcon, Check, Loader, X } from 'lucide-react';

interface Props {
  reportId: string;
  reportName: string;
  token: string;
  onClose: () => void;
}

export default function ReportSharingModal({ reportId, reportName, token, onClose }: Props) {
  const [shareType, setShareType] = useState<'link' | 'email'>('link');
  const [doctorEmail, setDoctorEmail] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        share_type: shareType,
        message: message || undefined
      };

      if (shareType === 'email') {
        Object.assign(payload, { doctor_email: doctorEmail });
      }

      const response = await fetch(
        `${API_URL}/api/v1/reports/${reportId}/share`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error || data.message || (Array.isArray(data.errors) ? data.errors.join(', ') : 'Failed to share report');
        throw new Error(errorMsg);
      }

      setShareLink(data.share_link);
      setSuccess(true);

      // Reset form
      setTimeout(() => {
        setDoctorEmail('');
        setMessage('');
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to share');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const openWhatsApp = () => {
    const text = `I've shared a medical report with you: ${shareLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const openEmail = () => {
    const subject = `Medical Report: ${reportName}`;
    const body = `I've shared a medical report with you. You can view it here:\n\n${shareLink}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  if (success && shareLink) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full overflow-hidden">
          {/* Header */}
          <div className="bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800 p-4 flex justify-between items-center">
            <h2 className="text-lg font-bold text-green-900 dark:text-green-300 flex items-center gap-2">
              <Check className="h-5 w-5" />
              Report Shared Successfully! ✓
            </h2>
            <button
              onClick={onClose}
              className="text-green-600 hover:text-green-700 dark:hover:text-green-400"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* Share Link Section */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Share Link (Never expires)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareLink}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Send Via Options */}
            <div>
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Send to doctor:
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={openWhatsApp}
                  className="px-4 py-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition flex items-center justify-center gap-2 font-semibold"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </button>
                <button
                  onClick={openEmail}
                  className="px-4 py-3 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition flex items-center justify-center gap-2 font-semibold"
                >
                  <Mail className="h-4 w-4" />
                  Email
                </button>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-800 dark:text-blue-300">
              <p>
                ✓ Doctor can view this report without login
                <br />
                ✓ Report never expires
                <br />
                ✓ You can revoke access anytime
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 dark:border-slate-700 p-4">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-4 flex justify-between items-center">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Report with Doctor
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-indigo-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Share Type Selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Share Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShareType('link')}
                className={`px-4 py-3 rounded-lg border-2 transition font-semibold flex items-center justify-center gap-2 ${
                  shareType === 'link'
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'
                    : 'border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:border-indigo-600'
                }`}
              >
                <LinkIcon className="h-4 w-4" />
                Share Link
              </button>
              <button
                onClick={() => setShareType('email')}
                className={`px-4 py-3 rounded-lg border-2 transition font-semibold flex items-center justify-center gap-2 ${
                  shareType === 'email'
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'
                    : 'border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:border-indigo-600'
                }`}
              >
                <Mail className="h-4 w-4" />
                Via Email
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleShare} className="space-y-4">
            {shareType === 'email' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Doctor's Email
                  </label>
                  <input
                    type="email"
                    value={doctorEmail}
                    onChange={(e) => setDoctorEmail(e.target.value)}
                    placeholder="doctor@clinic.com"
                    required={shareType === 'email'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Doctor's Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Dr. John Doe"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </>
            )}

            {/* Message */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Message (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add any context or notes..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || (shareType === 'email' && !doctorEmail)}
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition font-bold flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Sharing...
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  Share Report
                </>
              )}
            </button>
          </form>

          {/* Info Box */}
          <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-3 text-xs text-indigo-800 dark:text-indigo-300">
            <p>
              🔗 <strong>Link Sharing:</strong> Doctor views without login. Can revoke anytime.
              <br />
              📧 <strong>Email Sharing:</strong> We send the link to doctor's email.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
