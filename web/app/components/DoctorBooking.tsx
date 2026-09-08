'use client';

import React, { useEffect, useState } from 'react';
import { Phone, MessageCircle, Mail, Globe, Check, Loader } from 'lucide-react';

interface BookingMethod {
  method: string;
  name: string;
  icon: string;
  description: string;
  link: string;
  priority: number;
}

interface Props {
  doctorId: number;
  doctorName: string;
  token: string;
}

export default function DoctorBooking({ doctorId, doctorName, token }: Props) {
  const [methods, setMethods] = useState<BookingMethod[]>([]);
  const [recommended, setRecommended] = useState<BookingMethod | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDateTime, setSelectedDateTime] = useState('');
  const [notes, setNotes] = useState('');
  const [booking, setBooking] = useState<any>(null);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  useEffect(() => {
    fetchBookingOptions();
  }, [token, doctorId]);

  const fetchBookingOptions = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
      const response = await fetch(
        `${API_URL}/api/v1/doctors/${doctorId}/booking-options`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (!response.ok) throw new Error('Failed to fetch booking options');
      const data = await response.json();
      setMethods(data.available_methods || []);
      setRecommended(data.recommended_method);
    } catch (err) {
      console.error('Failed to load booking options:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (method: string) => {
    setBookingInProgress(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
      const response = await fetch(
        `${API_URL}/api/v1/doctors/${doctorId}/book`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            method,
            datetime: selectedDateTime || new Date(Date.now() + 86400000).toISOString(),
            notes
          })
        }
      );
      if (!response.ok) throw new Error('Booking failed');
      const data = await response.json();
      setBooking(data);

      // Open booking link if available
      if (data.action_link) {
        window.open(data.action_link, '_blank');
      }
    } catch (err) {
      console.error('Booking error:', err);
      alert('Failed to process booking');
    } finally {
      setBookingInProgress(false);
    }
  };

  if (loading) return <div className="text-center py-4">Loading booking options...</div>;

  if (methods.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
        <p className="text-yellow-800">No booking methods available for this doctor</p>
      </div>
    );
  }

  if (booking) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <Check className="h-12 w-12 text-green-600 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-green-900 mb-2">{booking.title}</h3>
        <p className="text-green-700 mb-4">{booking.instructions}</p>
        {booking.message_preview && (
          <div className="bg-white p-4 rounded mb-4 text-left text-sm text-gray-600">
            <p className="font-semibold text-gray-900 mb-2">Message Preview:</p>
            <p>{booking.message_preview}</p>
          </div>
        )}
        <p className="text-sm text-green-600 mb-4">📌 {booking.availability_note}</p>
        <button
          onClick={() => setBooking(null)}
          className="text-green-600 hover:text-green-700 font-semibold"
        >
          ← Back to Methods
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Book Appointment</h3>

      {/* Recommended Badge */}
      {recommended && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-700">
            ⭐ <strong>Recommended:</strong> {recommended.name} - {recommended.description}
          </p>
        </div>
      )}

      {/* DateTime and Notes */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Preferred Date & Time
          </label>
          <input
            type="datetime-local"
            value={selectedDateTime}
            onChange={(e) => setSelectedDateTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Additional Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific concerns or questions..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
        </div>
      </div>

      {/* Booking Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {methods.map((method) => (
          <button
            key={method.method}
            onClick={() => handleBook(method.method)}
            disabled={bookingInProgress}
            className={`p-4 rounded-lg border-2 text-left transition ${
              method.method === recommended?.method
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-500'
            } ${bookingInProgress ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{method.icon}</span>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{method.name}</p>
                <p className="text-sm text-gray-600">{method.description}</p>
                {method.method === recommended?.method && (
                  <p className="text-xs text-blue-600 mt-1">✓ Recommended</p>
                )}
              </div>
              {bookingInProgress && (
                <Loader className="h-4 w-4 animate-spin text-blue-600" />
              )}
            </div>
          </button>
        ))}
      </div>

      <p className="text-xs text-gray-500 text-center">
        Click a method to proceed with booking
      </p>
    </div>
  );
}
