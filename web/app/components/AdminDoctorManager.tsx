'use client';

import React, { useState, useRef } from 'react';
import { Upload, Plus, Edit2, Trash2, Search } from 'lucide-react';

interface DoctorFormData {
  name: string;
  clinic_name: string;
  city: string;
  state: string;
  phone_number: string;
  whatsapp: string;
  email: string;
  booking_platform_url: string;
  available_from: string;
  available_to: string;
  specialty_id: number;
}

interface Props {
  token: string;
}

export default function AdminDoctorManager({ token }: Props) {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<DoctorFormData>>({});
  const [importStatus, setImportStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/admin/doctors`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ doctor: formData })
      });

      if (!response.ok) throw new Error('Failed to add doctor');

      const data = await response.json();
      setDoctors([...doctors, data.doctor]);
      setFormData({});
      setShowForm(false);
      alert('Doctor added successfully!');
    } catch (err) {
      alert(`Error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus('Uploading...');
    const formDataObj = new FormData();
    formDataObj.append('file', file);

    try {
      const response = await fetch(`${API_URL}/api/v1/admin/doctors/bulk-import`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataObj
      });

      const data = await response.json();
      setImportStatus(`✅ Imported: ${data.imported}, Failed: ${data.errors}`);
    } catch (err) {
      setImportStatus(`❌ Error: ${err}`);
    }
  };

  const handleDeleteDoctor = async (doctorId: number) => {
    if (!confirm('Delete this doctor?')) return;

    try {
      const response = await fetch(`${API_URL}/api/v1/admin/doctors/${doctorId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to delete');
      setDoctors(doctors.filter(d => d.id !== doctorId));
    } catch (err) {
      alert(`Error: ${err}`);
    }
  };

  const filteredDoctors = doctors.filter(doc =>
    doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.clinic?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6 bg-white rounded-lg">
      <h2 className="text-2xl font-bold text-gray-900">Doctor Management</h2>

      {/* Import Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-3">Bulk Import</h3>
        <div className="space-y-2">
          <p className="text-sm text-blue-800">
            Upload CSV with columns: name, clinic, city, state, phone, whatsapp, email, booking_url
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleBulkImport}
            ref={fileInputRef}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            <Upload className="h-4 w-4" />
            Upload CSV
          </button>
          {importStatus && <p className="text-sm">{importStatus}</p>}
        </div>
      </div>

      {/* Add Doctor Form */}
      {showForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <form onSubmit={handleAddDoctor} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Doctor Name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded"
                required
              />
              <input
                type="text"
                placeholder="Clinic Name"
                value={formData.clinic_name || ''}
                onChange={(e) => setFormData({ ...formData, clinic_name: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded"
                required
              />
              <input
                type="text"
                placeholder="City"
                value={formData.city || ''}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded"
              />
              <input
                type="text"
                placeholder="Phone"
                value={formData.phone_number || ''}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded"
              />
              <input
                type="text"
                placeholder="WhatsApp"
                value={formData.whatsapp || ''}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded"
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Add Doctor'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Add Button */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search doctors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Doctor
        </button>
      </div>

      {/* Doctors List */}
      <div className="space-y-3">
        {filteredDoctors.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No doctors found</p>
        ) : (
          filteredDoctors.map(doc => (
            <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">Dr. {doc.name}</h4>
                  <p className="text-sm text-gray-600">{doc.clinic} • {doc.city}</p>
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    <p>📞 {doc.phone} | 💬 {doc.whatsapp || 'N/A'}</p>
                    <p>📧 {doc.email || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteDoctor(doc.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
