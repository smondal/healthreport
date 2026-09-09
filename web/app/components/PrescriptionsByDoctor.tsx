'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Phone, MapPin, Star, Download, Trash2, ChevronDown, ChevronUp, Search, Share2 } from 'lucide-react';
import ReportSharingModal from './ReportSharingModal';

interface Doctor {
  id: number | null;
  name: string;
  clinic: string;
  phone: string;
  specialty?: string;
  verified?: boolean;
  rating?: number;
}

interface Prescription {
  id: string;
  filename: string;
  uploaded_at: string;
  doctor_name: string;
  doctor_phone: string;
  doctor_clinic: string;
  extracted_at?: string;
  family_member: string;
}

interface DoctorGroup {
  doctor: Doctor;
  prescriptions: Prescription[];
}

interface Props {
  token: string;
}

export default function PrescriptionsByDoctor({ token }: Props) {
  const [doctorGroups, setDoctorGroups] = useState<DoctorGroup[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<DoctorGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDoctors, setExpandedDoctors] = useState<Set<number | null>>(new Set());
  const [stats, setStats] = useState({ totalPrescriptions: 0, totalDoctors: 0, unlinked: 0 });
  const [sharingModal, setSharingModal] = useState<{ open: boolean; reportId?: string; reportName?: string }>({
    open: false
  });

  useEffect(() => {
    if (!token) return;

    const fetchPrescriptions = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
        const response = await fetch(`${API_URL}/api/v1/prescriptions/by-doctor`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch prescriptions');
        const data = await response.json();
        setDoctorGroups(data.doctors_with_prescriptions || []);
        setFilteredGroups(data.doctors_with_prescriptions || []);
        setStats({
          totalPrescriptions: data.total_prescriptions || 0,
          totalDoctors: data.total_doctors || 0,
          unlinked: data.unlinked_prescriptions || 0
        });
      } catch (err) {
        console.error('Failed to load prescriptions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, [token]);

  // Filter doctors by search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredGroups(doctorGroups);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = doctorGroups.filter(group =>
      group.doctor.name.toLowerCase().includes(query) ||
      group.doctor.clinic?.toLowerCase().includes(query) ||
      group.doctor.specialty?.toLowerCase().includes(query) ||
      group.doctor.phone?.includes(query)
    );
    setFilteredGroups(filtered);
  }, [searchQuery, doctorGroups]);

  const toggleExpand = (doctorId: number | null) => {
    const newExpanded = new Set(expandedDoctors);
    if (newExpanded.has(doctorId)) {
      newExpanded.delete(doctorId);
    } else {
      newExpanded.add(doctorId);
    }
    setExpandedDoctors(newExpanded);
  };

  const handleDownload = async (reportId: string, filename: string) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');

      const response = await fetch(`${API_URL}/api/v1/reports/${reportId}/download`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to download report');

      // Get the file blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'report.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Failed to download report');
    }
  };

  const handleDelete = async (reportId: string, filename: string) => {
    if (!confirm(`Delete "${filename}"? This action cannot be undone.`)) return;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');

      const response = await fetch(`${API_URL}/api/v1/reports/${reportId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to delete report');

      // Remove from list and update stats
      const updatedGroups = doctorGroups
        .map(group => ({
          ...group,
          prescriptions: group.prescriptions.filter(rx => rx.id !== reportId)
        }))
        .filter(group => group.prescriptions.length > 0);

      setDoctorGroups(updatedGroups);
      setFilteredGroups(updatedGroups);

      // Update stats
      setStats(prev => ({
        ...prev,
        totalPrescriptions: Math.max(0, prev.totalPrescriptions - 1)
      }));

      alert('Report deleted successfully');
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete report');
    }
  };

  if (loading) return <div className="text-center py-8">Loading prescriptions...</div>;

  if (doctorGroups.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No prescriptions found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
          <p className="text-sm font-medium text-blue-700 mb-1">Total Prescriptions</p>
          <p className="text-3xl font-bold text-blue-900">{stats.totalPrescriptions}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
          <p className="text-sm font-medium text-green-700 mb-1">Doctors</p>
          <p className="text-3xl font-bold text-green-900">{stats.totalDoctors}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6 border border-yellow-200">
          <p className="text-sm font-medium text-yellow-700 mb-1">Unlinked Prescriptions</p>
          <p className="text-3xl font-bold text-yellow-900">{stats.unlinked}</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by doctor name, clinic, specialty, or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">
          {searchQuery ? `Found ${filteredGroups.length} doctor${filteredGroups.length !== 1 ? 's' : ''}` : 'All Doctors'}
        </h3>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            Clear search
          </button>
        )}
      </div>

      {filteredGroups.map((group, idx) => {
        const doctorId = group.doctor.id;
        const isExpanded = expandedDoctors.has(doctorId);

        return (
          <div key={doctorId || `unlinked-${idx}`} className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Doctor Header */}
            <button
              onClick={() => toggleExpand(doctorId)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div className="text-left flex-1">
                  <h4 className="text-lg font-bold text-gray-900">{group.doctor.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-2 flex-wrap">
                    {group.doctor.clinic && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {group.doctor.clinic}
                      </div>
                    )}
                    {group.doctor.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        {group.doctor.phone}
                      </div>
                    )}
                    {group.doctor.specialty && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        {group.doctor.specialty}
                      </span>
                    )}
                    {group.doctor.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        {group.doctor.rating}
                      </div>
                    )}
                    {!group.doctor.verified && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">
                        Not verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {group.prescriptions.length}
                </span>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </button>

            {/* Prescriptions List */}
            {isExpanded && (
              <div className="border-t border-gray-200 bg-gray-50 p-6 space-y-3">
                {group.prescriptions.map((rx) => (
                  <div key={rx.id} className="bg-white rounded-lg p-4 flex items-center justify-between hover:shadow-md transition">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{rx.filename}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1 flex-wrap">
                        <span>{new Date(rx.uploaded_at).toLocaleDateString()}</span>
                        {rx.family_member && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                            {rx.family_member}
                          </span>
                        )}
                        {rx.extracted_at && (
                          <span className="text-xs text-green-600">✓ Info extracted</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSharingModal({ open: true, reportId: rx.id, reportName: rx.filename })}
                        className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition"
                        title="Share prescription"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(rx.id, rx.filename)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                        title="Download prescription"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rx.id, rx.filename)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                        title="Delete prescription"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Sharing Modal */}
      {sharingModal.open && sharingModal.reportId && (
        <ReportSharingModal
          reportId={sharingModal.reportId}
          reportName={sharingModal.reportName || 'Prescription'}
          token={token}
          onClose={() => setSharingModal({ open: false })}
        />
      )}
    </div>
  );
}
