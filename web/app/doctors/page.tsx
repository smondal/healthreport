'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import {
  Search,
  MapPin,
  Star,
  Briefcase,
  Phone,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader,
  Stethoscope,
} from 'lucide-react';
import LanguageSelector from '@/app/components/LanguageSelector';

// TypeScript Interfaces
interface Specialty {
  id: string;
  name: string;
  description: string;
  icon: string;
  doctor_count: number;
}

interface Doctor {
  id: string;
  name: string;
  specialty: Specialty;
  clinic: string;
  city: string;
  state: string;
  experience_years: number;
  rating: number | null;
  verified: boolean;
  maps_url: string;
}

interface DoctorListResponse {
  doctors: Doctor[];
  total: number;
  page: number;
  pages: number;
}

const SPECIALTY_ICONS: Record<string, string> = {
  'Cardiologist': '❤️',
  'Endocrinologist': '⚕️',
  'Nephrologist': '🧬',
  'Gastroenterologist': '🫀',
  'Pulmonologist': '🫁',
  'Neurologist': '🧠',
  'Dermatologist': '🏥',
  'Psychiatrist': '💭',
  'General Practitioner': '👨‍⚕️',
  'Orthopedist': '🦴',
  'ENT Specialist': '👂',
  'Ophthalmologist': '👁️',
};

export default function DoctorsPage() {
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const { t } = useTranslations();

  // State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [city, setCity] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);

  // Autocomplete state
  const [cities, setCities] = useState<string[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [filteredCities, setFilteredCities] = useState<string[]>([]);

  // Auth check
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Fetch specialties and cities
  useEffect(() => {
    const fetchSpecialties = async () => {
      if (!token) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/specialties`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch specialties');
        const data = await response.json();
        setSpecialties(data);
      } catch (err: any) {
        console.error('Fetch specialties error:', err);
      }
    };

    fetchSpecialties();
  }, [token]);

  // Fetch all cities for autocomplete
  useEffect(() => {
    const fetchCities = async () => {
      if (!token) return;

      try {
        // Get all doctors to extract unique cities
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/doctors?page=1`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.ok) {
          const data = await response.json();
          // Extract unique cities and sort them
          const uniqueCities = Array.from(new Set(data.doctors.map((d: Doctor) => d.city))).sort() as string[];
          setCities(uniqueCities);
        }
      } catch (err: any) {
        console.error('Fetch cities error:', err);
      }
    };

    fetchCities();
  }, [token]);

  // Fetch doctors based on filters
  const fetchDoctors = useCallback(
    async (page: number = 1) => {
      if (!token) return;

      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.append('page', page.toString());

        if (city.trim()) {
          params.append('city', city.trim());
        }

        if (selectedSpecialty) {
          params.append('specialty', selectedSpecialty);
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/doctors?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch doctors');

        const data: DoctorListResponse = await response.json();
        setDoctors(data.doctors);
        setTotalPages(data.pages);
        setTotalDoctors(data.total);
        setCurrentPage(data.page);
      } catch (err: any) {
        console.error('Fetch doctors error:', err);
        setError(err.message || 'Failed to load doctors. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    [token, city, selectedSpecialty]
  );

  // Handle city input change with autocomplete
  const handleCityChange = (value: string) => {
    setCity(value);
    setShowCityDropdown(true);

    if (value.trim() === '') {
      setFilteredCities(cities);
    } else {
      const filtered = cities.filter((c) =>
        c.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredCities(filtered);
    }
  };

  // Handle city selection from dropdown
  const handleSelectCity = (selectedCity: string) => {
    setCity(selectedCity);
    setShowCityDropdown(false);
  };

  // Handle search
  const handleSearch = () => {
    setCurrentPage(1);
    fetchDoctors(1);
  };

  // Handle pagination
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      fetchDoctors(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      fetchDoctors(currentPage + 1);
    }
  };

  // Get specialty display name
  const getSpecialtyName = (specialty: Specialty): string => {
    return specialty.name || 'Specialist';
  };

  // Get specialty icon
  const getSpecialtyIcon = (specialtyName: string): string => {
    return SPECIALTY_ICONS[specialtyName] || '⚕️';
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.city-dropdown-container')) {
        setShowCityDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-800 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link
            href="/dashboard"
            className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent"
          >
            {t('medlens')}
          </Link>
          <div className="flex gap-6 items-center">
            <Link
              href="/dashboard"
              className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition"
            >
              Dashboard
            </Link>
            <Link
              href="/reports"
              className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition"
            >
              {t('yourReports')}
            </Link>
            <Link
              href="/profile"
              className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition"
            >
              {t('profile')}
            </Link>
            <LanguageSelector />
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link
          href="/dashboard"
          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium mb-8 inline-flex items-center gap-2"
        >
          ← Back to Dashboard
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <Stethoscope className="h-10 w-10 text-indigo-600" />
            Find Specialists
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Search and connect with qualified doctors in your area
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* City Autocomplete Input */}
            <div className="relative city-dropdown-container">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                <MapPin className="inline-block h-4 w-4 mr-2" />
                City or Location
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g., Mumbai, Delhi, Bangalore"
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  onFocus={() => {
                    setShowCityDropdown(true);
                    setFilteredCities(cities);
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full px-4 py-3 border-2 border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:border-indigo-500 dark:bg-slate-700 dark:text-white"
                />

                {/* City Dropdown */}
                {showCityDropdown && filteredCities.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                    {filteredCities.map((c) => (
                      <button
                        key={c}
                        onClick={() => handleSelectCity(c)}
                        className="w-full text-left px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-600 last:border-b-0 transition"
                      >
                        <MapPin className="h-4 w-4 text-indigo-600" />
                        {c}
                      </button>
                    ))}
                  </div>
                )}

                {/* No results message */}
                {showCityDropdown && city.trim() !== '' && filteredCities.length === 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-lg shadow-lg z-50 p-4">
                    <p className="text-slate-600 dark:text-slate-400 text-center text-sm">No cities found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Specialty Filter */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                <Briefcase className="inline-block h-4 w-4 mr-2" />
                Specialty
              </label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-4 py-3 border-2 border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:border-indigo-500 dark:bg-slate-700 dark:text-white"
              >
                <option value="">All Specialties</option>
                {specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.name}>
                    {getSpecialtyIcon(specialty.name)} {getSpecialtyName(specialty)}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <div className="flex items-end">
              <button
                onClick={handleSearch}
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-slate-400 disabled:to-slate-400 text-white font-bold rounded-lg transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5" />
                    Search
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results info */}
          {totalDoctors > 0 && !loading && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Showing <span className="font-semibold">{doctors.length}</span> of{' '}
              <span className="font-semibold">{totalDoctors}</span> doctors
            </p>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-800 dark:text-red-300 font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400"></div>
          </div>
        )}

        {/* Doctor Cards Grid */}
        {!loading && doctors.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {doctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden"
                >
                  {/* Header with specialty badge */}
                  <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold">{doctor.name}</h3>
                        <p className="text-indigo-100 mt-1">
                          {getSpecialtyIcon(getSpecialtyName(doctor.specialty))}{' '}
                          {getSpecialtyName(doctor.specialty)}
                        </p>
                      </div>
                      {doctor.verified && (
                        <div className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-xs font-bold">
                          ✓ Verified
                        </div>
                      )}
                    </div>

                    {/* Rating */}
                    {doctor.rating !== null && (
                      <div className="flex items-center gap-2 bg-white/20 w-fit px-3 py-1 rounded-lg">
                        <Star className="h-4 w-4 text-yellow-300 fill-yellow-300" />
                        <span className="font-bold">{doctor.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    {/* Clinic Info */}
                    <div className="mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Clinic/Hospital</p>
                      <p className="font-semibold text-slate-900 dark:text-white mb-3">
                        {doctor.clinic}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {doctor.city}, {doctor.state}
                      </p>
                    </div>

                    {/* Experience */}
                    <div className="mb-6">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Experience</p>
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-indigo-600" />
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {doctor.experience_years}+ years
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <a
                        href={doctor.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
                      >
                        <MapPin className="h-4 w-4" />
                        View on Maps
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button className="w-full px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold rounded-lg transition">
                        Book Appointment
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-6 mb-8">
                <button
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="px-6 py-3 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 hover:border-indigo-600 dark:hover:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 dark:text-white font-semibold rounded-lg transition flex items-center gap-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                    const pageNum =
                      totalPages > 5 ? Math.max(1, currentPage - 2) + i : i + 1;
                    if (pageNum > totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => fetchDoctors(pageNum)}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${
                          pageNum === currentPage
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white hover:border-indigo-600 dark:hover:border-indigo-400'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="px-6 py-3 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 hover:border-indigo-600 dark:hover:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 dark:text-white font-semibold rounded-lg transition flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Page info */}
            <div className="text-center text-slate-600 dark:text-slate-400 text-sm">
              Page {currentPage} of {totalPages}
            </div>
          </>
        )}

        {/* Empty State */}
        {!loading && doctors.length === 0 && totalDoctors === 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              No doctors found
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Try adjusting your search criteria or filters
            </p>
            <button
              onClick={() => {
                setCity('');
                setSelectedSpecialty('');
                setCurrentPage(1);
              }}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl p-8 border-2 border-indigo-200 dark:border-indigo-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
            💡 Tips for Finding the Right Doctor
          </h3>
          <ul className="space-y-2 text-slate-700 dark:text-slate-300">
            <li>
              <strong>Search by specialty:</strong> Select the right specialist for your condition
            </li>
            <li>
              <strong>Check location:</strong> Filter by city to find doctors near you
            </li>
            <li>
              <strong>Review ratings:</strong> Look for doctors with high ratings and good reviews
            </li>
            <li>
              <strong>Check experience:</strong> Prefer doctors with more years of experience
            </li>
            <li>
              <strong>Verify status:</strong> Look for the verified badge for authenticated doctors
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
