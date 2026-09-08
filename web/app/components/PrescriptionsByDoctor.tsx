'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Phone, MapPin, Star, Download, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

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
  const [loading, setLoading] = useState(true);
  const [expandedDoctors, setExpandedDoctors] = useState<Set<number | null>>(new Set());

  useEffect(() => {
    if (!token) return;

    const fetchPrescriptions = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/api/v1/prescriptions/by-doctor`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch prescriptions');
        const data = await response.json();
        setDoctorGroups(data.doctors_with_prescriptions || []);
      } catch (err) {
        console.error('Failed to load prescriptions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, [token]);

  const toggleExpand = (doctorId: number | null) => {
    const newExpanded = new Set(expandedDoctors);
    if (newExpanded.has(doctorId)) {
      newExpanded.delete(doctorId);
    } else {
      newExpanded.add(doctorId);
    }
    setExpandedDoctors(newExpanded);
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
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Prescriptions by Doctor</h3>

      {doctorGroups.map((group, idx) => {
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
                      <button className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition">
                        <Download className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition">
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
    </div>
  );
}
