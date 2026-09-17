/**
 * TypeScript Interfaces for RxAnalyze Application
 */

// ============================================================================
// USER & PROFILE TYPES
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'support';
  created_at: string;
  last_sign_in_at?: string;
  notification_emails_enabled?: boolean;
}

export interface HealthProfile {
  id: string;
  user_id: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other' | 'not_specified';
  height_cm?: number;
  weight_kg?: number;
  dietary_preference?: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'jain' | 'not_specified';
  allergies?: string; // Encrypted
  medications?: string; // Encrypted
  existing_conditions?: string; // Encrypted
  preferred_language?: 'english' | 'hindi' | 'bengali';
  preferred_location?: PreferredLocation;
  age?: number; // Computed from date_of_birth
  bmi?: number; // Computed from height and weight
  created_at?: string;
  updated_at?: string;
}

export interface PreferredLocation {
  city?: string;
  state?: string;
  pin_code?: string;
}

export interface ProfileFormData {
  name: string;
  email: string;
  date_of_birth?: string;
  gender?: string;
  height_cm?: number;
  weight_kg?: number;
  dietary_preference?: string;
  allergies?: string;
  medications?: string;
  existing_conditions?: string;
  preferred_location?: PreferredLocation;
}

export interface UserPreferences {
  language: 'english' | 'hindi' | 'bengali';
  notificationsEnabled: boolean;
  weeklyDigest: boolean;
  reportUpdates: boolean;
  aiAnalysisConsent: boolean;
  dataStorageConsent: boolean;
}

export interface PasswordChangeRequest {
  old_password: string;
  new_password: string;
}

export interface ProfileResponse {
  user: User;
  health_profile: HealthProfile;
}

export interface DataExportResponse {
  data: {
    user: User;
    health_profile: HealthProfile;
    medical_reports?: MedicalReport[];
    health_recommendations?: HealthRecommendation[];
  };
}

export interface Notification {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  id: string;
}

export interface ApiErrorResponse {
  error?: string;
  errors?: string[];
  message?: string;
}

// ============================================================================
// DOCTOR & SPECIALTY TYPES
// ============================================================================

export interface Specialty {
  id: string;
  name: string;
  description: string;
  icon: string;
  doctor_count: number;
}

export interface Doctor {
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

export interface DoctorDetailed extends Doctor {
  address: string;
  pin_code: string;
  phone: string;
  latitude: number;
  longitude: number;
}

export interface DoctorListResponse {
  doctors: Doctor[];
  total: number;
  page: number;
  pages: number;
}

export interface RecommendedSpecialtiesResponse {
  recommended: Specialty[];
  all_specialties: Specialty[];
}

// ============================================================================
// MEDICAL REPORT & HEALTH TYPES
// ============================================================================

export interface MedicalReport {
  id: string;
  user_id: string;
  filename: string;
  file_key: string;
  file_size: number;
  mime_type: string;
  report_type: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  processed_at?: string;
  processing_error?: string;
  created_at: string;
  updated_at: string;
}

export interface HealthRecommendation {
  id: string;
  user_id: string;
  category: string;
  recommendation_type: string;
  text: string;
  urgency: number;
  created_at: string;
}
