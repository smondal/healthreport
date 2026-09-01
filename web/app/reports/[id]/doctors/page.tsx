'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import {
  ArrowLeft,
  AlertCircle,
  Loader,
  Star,
  MapPin,
  Briefcase,
  ExternalLink,
  CheckCircle,
  ArrowRight,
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

interface RecommendedSpecialtiesResponse {
  recommended: Specialty[];
  all_specialties: Specialty[];
}

interface DoctorsBySpecialtyResponse {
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

export default function ReportDoctorRecommendationsPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token } = useAuth();
  const { t } = useTranslations();

  // State
  const [recommendedSpecialties, setRecommendedSpecialties] = useState<Specialty[]>([]);
  const [allSpecialties, setAllSpecialties] = useState<Specialty[]>([]);
  const [doctorsBySpecialty, setDoctorsBySpecialty] = useState<Record<string, Doctor[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedSpecialties, setExpandedSpecialties] = useState<Record<string, boolean>>({});

  // Auth check
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Fetch recommended specialties and doctors
  useEffect(() => {
    if (!token || !params.id) return;

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch recommended specialties
        const specResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/specialties/for_report/${params.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!specResponse.ok) {
          throw new Error('Failed to fetch recommendations');
        }

        const specData: RecommendedSpecialtiesResponse = await specResponse.json();
        setRecommendedSpecialties(specData.recommended);
        setAllSpecialties(specData.all_specialties);

        // Expand first recommended specialty by default
        if (specData.recommended.length > 0) {
          setExpandedSpecialties({
            [specData.recommended[0].name]: true,
          });

          // Fetch doctors for first specialty
          await fetchDoctorsForSpecialty(specData.recommended[0].name);
        }
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [token, params.id]);

  // Fetch doctors for a specific specialty
  const fetchDoctorsForSpecialty = async (specialtyName: string) => {
    if (!token || doctorsBySpecialty[specialtyName]) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/doctors?specialty=${encodeURIComponent(
          specialtyName
        )}&page=1`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch doctors');

      const data: DoctorsBySpecialtyResponse = await response.json();
      setDoctorsBySpecialty((prev) => ({
        ...prev,
        [specialtyName]: data.doctors.slice(0, 3), // Show top 3 doctors
      }));
    } catch (err: any) {
      console.error('Fetch doctors error:', err);
    }
  };

  // Handle specialty expansion
  const toggleSpecialty = async (specialtyName: string) => {
    setExpandedSpecialties((prev) => ({
      ...prev,
      [specialtyName]: !prev[specialtyName],
    }));

    if (!expandedSpecialties[specialtyName] && !doctorsBySpecialty[specialtyName]) {
      await fetchDoctorsForSpecialty(specialtyName);
    }
  };

  // Get specialty icon
  const getSpecialtyIcon = (specialtyName: string): string => {
    return SPECIALTY_ICONS[specialtyName] || '⚕️';
  };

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
            <LanguageSelector />
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link
          href={`/reports/${params.id}`}
          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium mb-8 inline-flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Report
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <Stethoscope className="h-10 w-10 text-indigo-600" />
            Recommended Specialists
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Based on your report findings, here are the specialists you should consult
          </p>
        </div>

        {/* Medical Disclaimer */}
        <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-xl flex gap-4">
          <AlertCircle className="h-6 w-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-900 dark:text-amber-300 mb-1">
              Important Medical Disclaimer
            </p>
            <p className="text-amber-800 dark:text-amber-300 text-sm">
              These recommendations are based on AI analysis of your report. Always consult
              with qualified healthcare professionals before making medical decisions.
            </p>
          </div>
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

        {/* Recommended Specialties */}
        {!loading && recommendedSpecialties.length > 0 && (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                Recommended Specialties
              </h2>

              <div className="space-y-4">
                {recommendedSpecialties.map((specialty, idx) => (
                  <div
                    key={specialty.id}
                    className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden"
                  >
                    {/* Specialty Header */}
                    <button
                      onClick={() => toggleSpecialty(specialty.name)}
                      className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700 transition text-left"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="text-4xl">
                          {getSpecialtyIcon(specialty.name)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                              {specialty.name}
                            </h3>
                            <span className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold">
                              #{idx + 1} Recommendation
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400">
                            {specialty.description}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {specialty.doctor_count} doctors available
                          </p>
                        </div>
                      </div>
                      <div className={`transform transition ${expandedSpecialties[specialty.name] ? 'rotate-180' : ''}`}>
                        <ArrowRight className="h-6 w-6 text-slate-400" />
                      </div>
                    </button>

                    {/* Doctors List */}
                    {expandedSpecialties[specialty.name] && (
                      <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-6 py-6">
                        {doctorsBySpecialty[specialty.name]?.length ? (
                          <div className="space-y-4">
                            {doctorsBySpecialty[specialty.name].map((doctor) => (
                              <div
                                key={doctor.id}
                                className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition"
                              >
                                <div className="flex items-start justify-between mb-3">
                                  <div>
                                    <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                                      {doctor.name}
                                    </h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                      {doctor.clinic}
                                    </p>
                                  </div>
                                  {doctor.verified && (
                                    <div className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                                      <CheckCircle className="h-3 w-3" /> Verified
                                    </div>
                                  )}
                                </div>

                                <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                                  <div>
                                    <p className="text-slate-600 dark:text-slate-400">Location</p>
                                    <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                                      <MapPin className="h-4 w-4" />
                                      {doctor.city}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-slate-600 dark:text-slate-400">Experience</p>
                                    <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                                      <Briefcase className="h-4 w-4" />
                                      {doctor.experience_years}+ yrs
                                    </p>
                                  </div>
                                  {doctor.rating !== null && (
                                    <div>
                                      <p className="text-slate-600 dark:text-slate-400">Rating</p>
                                      <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                        {doctor.rating.toFixed(1)}
                                      </p>
                                    </div>
                                  )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                  <a
                                    href={doctor.maps_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold rounded text-sm transition flex items-center justify-center gap-1"
                                  >
                                    <MapPin className="h-4 w-4" />
                                    Maps
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                  <button className="flex-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded text-sm transition">
                                    Book Now
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6">
                            <Loader className="h-6 w-6 animate-spin text-indigo-600 mx-auto mb-2" />
                            <p className="text-slate-600 dark:text-slate-400">Loading doctors...</p>
                          </div>
                        )}

                        {/* View More Button */}
                        <Link
                          href={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
                          className="w-full mt-4 px-4 py-2 border-2 border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-semibold rounded-lg transition flex items-center justify-center gap-2"
                        >
                          View More {specialty.name}s
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Other Specialties */}
            {allSpecialties.length > recommendedSpecialties.length && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                  Other Available Specialties
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allSpecialties
                    .filter(
                      (s) => !recommendedSpecialties.find((rs) => rs.id === s.id)
                    )
                    .map((specialty) => (
                      <Link
                        key={specialty.id}
                        href={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
                        className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl hover:border-indigo-300 transition border-2 border-slate-200 dark:border-slate-700"
                      >
                        <div className="text-4xl mb-4">{getSpecialtyIcon(specialty.name)}</div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                          {specialty.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                          {specialty.description}
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500 dark:text-slate-400">
                            {specialty.doctor_count} available
                          </span>
                          <ArrowRight className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* No Recommendations */}
        {!loading && recommendedSpecialties.length === 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              No Specific Recommendations Yet
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              We couldn't generate specific specialist recommendations from this report.
              You can browse all available specialists below.
            </p>

            {/* Browse All Specialties */}
            <div className="mt-8">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Browse by Specialty
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allSpecialties.map((specialty) => (
                  <Link
                    key={specialty.id}
                    href={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
                    className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4 hover:bg-indigo-50 dark:hover:bg-slate-600 transition border-2 border-slate-200 dark:border-slate-600"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getSpecialtyIcon(specialty.name)}</span>
                      <div className="text-left">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {specialty.name}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {specialty.doctor_count} doctors
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 ml-auto text-indigo-600 dark:text-indigo-400" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation to Full Doctor Search */}
        <div className="mt-12 bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-800 dark:to-blue-800 rounded-2xl shadow-lg p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Looking for more options?</h3>
              <p className="text-indigo-100">
                Browse our complete doctor directory with advanced search filters
              </p>
            </div>
            <Link
              href="/doctors"
              className="px-8 py-3 bg-white dark:bg-slate-200 text-indigo-600 dark:text-indigo-800 font-bold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-300 transition flex items-center gap-2 whitespace-nowrap"
            >
              Find More Doctors
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 justify-center mt-8 mb-8">
          <Link
            href={`/reports/${params.id}`}
            className="px-8 py-4 bg-slate-600 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold rounded-lg transition"
          >
            Back to Report
          </Link>
          <Link
            href={`/reports/${params.id}/diet`}
            className="px-8 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-lg transition"
          >
            View Diet Plan
          </Link>
          <Link
            href="/reports"
            className="px-8 py-4 border-2 border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-bold rounded-lg transition"
          >
            All Reports
          </Link>
        </div>
      </div>
    </div>
  );
}
