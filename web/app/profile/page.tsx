'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import { useLanguagePreference } from '@/lib/useLanguagePreference';
import apiClient from '@/lib/api';
import Header from '@/app/components/Header';
import {
  Lock,
  LogOut,
  Trash2,
  Download,
  ChevronRight,
  Eye,
  EyeOff,
  Calendar,
  Mail,
  Phone,
  Home,
  Save,
  X,
  Check,
  AlertCircle,
  Globe,
} from 'lucide-react';

// TypeScript Interfaces
interface UserProfileData {
  id: string;
  email: string;
  name: string;
  role: string;
  created_at: string;
  last_sign_in_at?: string;
  notification_emails_enabled?: boolean;
}

interface HealthProfileData {
  id: string;
  date_of_birth?: string;
  gender?: string;
  height_cm?: number;
  weight_kg?: number;
  dietary_preference?: string;
  allergies?: string;
  medications?: string;
  existing_conditions?: string;
  preferred_language?: string;
  preferred_location?: {
    city?: string;
    state?: string;
    pin_code?: string;
  };
  age?: number;
  bmi?: number;
}

interface ProfileFormData {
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
  preferred_location?: {
    city?: string;
    state?: string;
    pin_code?: string;
  };
}

interface Notification {
  type: 'success' | 'error';
  message: string;
  id: string;
}

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

const DIETARY_PREFERENCES = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non_vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'jain', label: 'Jain' },
];

const LANGUAGES = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'हिंदी (Hindi)' },
  { value: 'bengali', label: 'বাংলা (Bengali)' },
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useTranslations();
  const { updateLanguage } = useLanguagePreference();

  // State Management
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'account' | 'health'>('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [healthProfile, setHealthProfile] = useState<HealthProfileData | null>(null);

  // Form States
  const [profileForm, setProfileForm] = useState<ProfileFormData>({
    name: '',
    email: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [preferences, setPreferences] = useState({
    language: 'english',
    notificationsEnabled: true,
    weeklyDigest: true,
    reportUpdates: true,
    aiAnalysisConsent: true,
    dataStorageConsent: true,
  });

  const [showPassword, setShowPassword] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [deleteConfirm, setDeleteConfirm] = useState(false);

  // Load Profile Data
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    fetchProfileData();
  }, [isAuthenticated, router]);

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/profile');

      console.log('Profile response:', response);

      // Handle user profile
      if (response.user) {
        setUserProfile(response.user);
        setProfileForm({
          name: response.user.name || '',
          email: response.user.email || '',
        });
      } else if (user) {
        // Fallback to auth context user data
        setUserProfile(user);
        setProfileForm({
          name: user.name || '',
          email: user.email || '',
        });
      }

      // Handle health profile
      if (response.health_profile) {
        setHealthProfile(response.health_profile);
        setProfileForm((prev) => ({
          ...prev,
          date_of_birth: response.health_profile.date_of_birth || '',
          gender: response.health_profile.gender || '',
          height_cm: response.health_profile.height_cm || undefined,
          weight_kg: response.health_profile.weight_kg || undefined,
          dietary_preference: response.health_profile.dietary_preference || '',
          allergies: response.health_profile.allergies || '',
          medications: response.health_profile.medications || '',
          existing_conditions: response.health_profile.existing_conditions || '',
          preferred_location: response.health_profile.preferred_location || {
            city: '',
            state: '',
            pin_code: '',
          },
        }));

        setPreferences((prev) => ({
          ...prev,
          language: response.health_profile.preferred_language || 'english',
        }));
      }
    } catch (error: any) {
      console.error('Error fetching profile:', {
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        data: error?.response?.data,
        message: error?.message,
      });

      // Still allow profile page to load with empty/default data
      if (user) {
        setUserProfile(user);
        setProfileForm({
          name: user.name || '',
          email: user.email || '',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addNotification = (type: 'success' | 'error', message: string) => {
    const id = Date.now().toString();
    setNotifications((prev) => [...prev, { type, message, id }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  const handleProfileChange = (field: string, value: any) => {
    setProfileForm((prev) => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...(prev[parent as keyof ProfileFormData] as any),
            [child]: value,
          },
        };
      }
      return {
        ...prev,
        [field]: value,
      };
    });
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      const payload = {
        user: {
          name: profileForm.name,
          email: profileForm.email,
        },
        health_profile: {
          date_of_birth: profileForm.date_of_birth,
          gender: profileForm.gender,
          height_cm: profileForm.height_cm,
          weight_kg: profileForm.weight_kg,
          dietary_preference: profileForm.dietary_preference,
          allergies: profileForm.allergies,
          medications: profileForm.medications,
          existing_conditions: profileForm.existing_conditions,
          preferred_location: profileForm.preferred_location,
        },
      };

      const response = await apiClient.patch('/profile', payload);

      if (response.user) {
        setUserProfile(response.user);
      }
      if (response.health_profile) {
        setHealthProfile(response.health_profile);
      }

      setIsEditing(false);
      addNotification('success', 'Profile updated successfully!');
    } catch (error: any) {
      console.error('Profile update error:', error);
      const errorMsg = error?.response?.data?.errors?.[0] || error?.message || error?.error || 'Failed to update profile';
      addNotification('error', errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.newPassword || !passwordForm.oldPassword || !passwordForm.confirmPassword) {
      addNotification('error', 'Please fill in all password fields');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addNotification('error', 'New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      addNotification('error', 'New password must be at least 8 characters');
      return;
    }

    try {
      setIsSaving(true);
      await apiClient.post('/auth/change-password', {
        auth: {
          old_password: passwordForm.oldPassword,
          new_password: passwordForm.newPassword,
          new_password_confirmation: passwordForm.confirmPassword,
        },
      });

      addNotification('success', 'Password changed successfully!');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      addNotification('error', error.error || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDataExport = async () => {
    try {
      const response = await apiClient.get('/profile/data-export');

      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rxanalyze-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      addNotification('success', 'Data exported successfully!');
    } catch (error: any) {
      addNotification('error', 'Failed to export data');
    }
  };

  const handleDeleteAccount = async () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }

    try {
      setIsSaving(true);
      await apiClient.delete('/profile');
      addNotification('success', 'Account scheduled for deletion');

      setTimeout(() => {
        logout();
        router.push('/');
      }, 2000);
    } catch (error: any) {
      addNotification('error', 'Failed to delete account');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoutAll = () => {
    logout();
    router.push('/login');
    addNotification('success', 'Logged out successfully');
  };

  if (!isAuthenticated) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Consistent Header */}
      <Header title="Profile & Settings" description="Manage your account and health information" />

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-top-2 ${
              notif.type === 'success'
                ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
                : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
            }`}
          >
            {notif.type === 'success' ? (
              <Check className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
            <span className="font-medium">{notif.message}</span>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-8">
          <Link href="/dashboard" className="hover:text-indigo-600">
            Dashboard
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-indigo-600 dark:text-indigo-400 font-medium">Profile & Settings</span>
        </div>

        <div className="flex gap-8">
          {/* Sidebar - Tabs */}
          <div className="hidden lg:flex flex-col w-48 gap-2">
            {[
              { id: 'profile', label: 'Profile', icon: Home },
              { id: 'preferences', label: 'Preferences', icon: Globe },
              { id: 'account', label: 'Account', icon: Lock },
              { id: 'health', label: 'Health Profile', icon: Calendar },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Mobile Tabs */}
          <div className="lg:hidden w-full mb-6">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as any)}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="profile">Profile</option>
              <option value="preferences">Preferences</option>
              <option value="account">Account</option>
              <option value="health">Health Profile</option>
            </select>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                      {isEditing ? 'Edit Profile' : 'Your Profile'}
                    </h2>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  {/* Account Information */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Name */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Full Name
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={profileForm.name}
                            onChange={(e) => handleProfileChange('name', e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <div className="text-lg text-slate-900 dark:text-white font-semibold">
                            {userProfile?.name}
                          </div>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          <Mail className="h-4 w-4" />
                          Email
                        </label>
                        {isEditing ? (
                          <input
                            type="email"
                            value={profileForm.email}
                            onChange={(e) => handleProfileChange('email', e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <div className="text-lg text-slate-900 dark:text-white font-semibold">
                            {userProfile?.email}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                        Health Information
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Date of Birth */}
                        <div>
                          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Calendar className="h-4 w-4" />
                            Date of Birth
                          </label>
                          {isEditing ? (
                            <input
                              type="date"
                              value={profileForm.date_of_birth || ''}
                              onChange={(e) => handleProfileChange('date_of_birth', e.target.value)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold">
                              {healthProfile?.date_of_birth
                                ? new Date(healthProfile.date_of_birth).toLocaleDateString()
                                : 'Not provided'}
                            </div>
                          )}
                          {healthProfile?.age && !isEditing && (
                            <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                              Age: {healthProfile.age} years
                            </div>
                          )}
                        </div>

                        {/* Gender */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Gender
                          </label>
                          {isEditing ? (
                            <select
                              value={profileForm.gender || ''}
                              onChange={(e) => handleProfileChange('gender', e.target.value)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="">Select Gender</option>
                              {GENDERS.map((g) => (
                                <option key={g.value} value={g.value}>
                                  {g.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold capitalize">
                              {healthProfile?.gender || 'Not provided'}
                            </div>
                          )}
                        </div>

                        {/* Height */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Height (cm)
                          </label>
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.1"
                              value={profileForm.height_cm || ''}
                              onChange={(e) => handleProfileChange('height_cm', e.target.value ? parseFloat(e.target.value) : undefined)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold">
                              {healthProfile?.height_cm ? `${healthProfile.height_cm} cm` : 'Not provided'}
                            </div>
                          )}
                        </div>

                        {/* Weight */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Weight (kg)
                          </label>
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.1"
                              value={profileForm.weight_kg || ''}
                              onChange={(e) => handleProfileChange('weight_kg', e.target.value ? parseFloat(e.target.value) : undefined)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold">
                              {healthProfile?.weight_kg ? `${healthProfile.weight_kg} kg` : 'Not provided'}
                            </div>
                          )}
                          {healthProfile?.bmi && !isEditing && (
                            <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                              BMI: {healthProfile.bmi}
                            </div>
                          )}
                        </div>

                        {/* Dietary Preference */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Dietary Preference
                          </label>
                          {isEditing ? (
                            <select
                              value={profileForm.dietary_preference || ''}
                              onChange={(e) => handleProfileChange('dietary_preference', e.target.value)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="">Select Dietary Preference</option>
                              {DIETARY_PREFERENCES.map((d) => (
                                <option key={d.value} value={d.value}>
                                  {d.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold capitalize">
                              {healthProfile?.dietary_preference
                                ? healthProfile.dietary_preference.replace(/_/g, ' ')
                                : 'Not provided'}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Medical Information */}
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                        Medical Information
                      </h3>

                      <div className="space-y-6">
                        {/* Allergies */}
                        <div>
                          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Lock className="h-4 w-4" />
                            Allergies (Encrypted)
                          </label>
                          {isEditing ? (
                            <textarea
                              value={profileForm.allergies || ''}
                              onChange={(e) => handleProfileChange('allergies', e.target.value)}
                              rows={3}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                              placeholder="List any allergies (e.g., peanuts, penicillin)"
                            />
                          ) : (
                            <div className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-700 p-3 rounded-lg min-h-12 flex items-center">
                              {healthProfile?.allergies || 'No allergies recorded'}
                            </div>
                          )}
                        </div>

                        {/* Medications */}
                        <div>
                          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Lock className="h-4 w-4" />
                            Current Medications (Encrypted)
                          </label>
                          {isEditing ? (
                            <textarea
                              value={profileForm.medications || ''}
                              onChange={(e) => handleProfileChange('medications', e.target.value)}
                              rows={3}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                              placeholder="List current medications and dosages"
                            />
                          ) : (
                            <div className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-700 p-3 rounded-lg min-h-12 flex items-center">
                              {healthProfile?.medications || 'No medications recorded'}
                            </div>
                          )}
                        </div>

                        {/* Existing Conditions */}
                        <div>
                          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Lock className="h-4 w-4" />
                            Existing Conditions (Encrypted)
                          </label>
                          {isEditing ? (
                            <textarea
                              value={profileForm.existing_conditions || ''}
                              onChange={(e) => handleProfileChange('existing_conditions', e.target.value)}
                              rows={3}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                              placeholder="List any chronic or existing medical conditions"
                            />
                          ) : (
                            <div className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-700 p-3 rounded-lg min-h-12 flex items-center">
                              {healthProfile?.existing_conditions || 'No conditions recorded'}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Home className="h-5 w-5" />
                        Preferred Location
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* City */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            City
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={profileForm.preferred_location?.city || ''}
                              onChange={(e) => handleProfileChange('preferred_location.city', e.target.value)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                              placeholder="e.g., Mumbai"
                            />
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold">
                              {profileForm.preferred_location?.city || 'Not provided'}
                            </div>
                          )}
                        </div>

                        {/* State */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            State
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={profileForm.preferred_location?.state || ''}
                              onChange={(e) => handleProfileChange('preferred_location.state', e.target.value)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                              placeholder="e.g., Maharashtra"
                            />
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold">
                              {profileForm.preferred_location?.state || 'Not provided'}
                            </div>
                          )}
                        </div>

                        {/* PIN Code */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            PIN Code
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={profileForm.preferred_location?.pin_code || ''}
                              onChange={(e) => handleProfileChange('preferred_location.pin_code', e.target.value)}
                              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                              placeholder="e.g., 400001"
                            />
                          ) : (
                            <div className="text-lg text-slate-900 dark:text-white font-semibold">
                              {profileForm.preferred_location?.pin_code || 'Not provided'}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {isEditing && (
                    <div className="flex gap-3 mt-8 border-t border-slate-200 dark:border-slate-700 pt-6">
                      <button
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition"
                      >
                        <Save className="h-4 w-4" />
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          fetchProfileData();
                        }}
                        className="flex items-center gap-2 px-6 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold rounded-lg transition"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PREFERENCES TAB */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                    Preferences & Settings
                  </h2>

                  <div className="space-y-6">
                    {/* Language Preference */}
                    <div className="pb-6 border-b border-slate-200 dark:border-slate-700">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Language
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                        Choose your preferred language across the application
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        {LANGUAGES.map((lang) => (
                          <button
                            key={lang.value}
                            onClick={() => setPreferences({ ...preferences, language: lang.value })}
                            className={`p-4 rounded-lg border-2 transition ${
                              preferences.language === lang.value
                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 hover:border-indigo-300'
                            }`}
                          >
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {lang.label}
                            </div>
                            {preferences.language === lang.value && (
                              <div className="text-indigo-600 dark:text-indigo-400 text-sm mt-1">✓ Selected</div>
                            )}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={async () => {
                          const success = await updateLanguage(preferences.language as 'english' | 'hindi' | 'bengali');
                          if (success) {
                            addNotification('success', 'Language preference updated!');
                          } else {
                            addNotification('error', 'Failed to update language');
                          }
                        }}
                        disabled={isSaving}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition"
                      >
                        {isSaving ? 'Updating...' : 'Save Language'}
                      </button>
                    </div>

                    {/* Notification Preferences */}
                    <div className="pb-6 border-b border-slate-200 dark:border-slate-700">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                        Email Notifications
                      </h3>

                      <div className="space-y-4">
                        {[
                          {
                            key: 'notificationsEnabled',
                            label: 'Enable All Notifications',
                            description: 'Receive email updates about your account',
                          },
                          {
                            key: 'weeklyDigest',
                            label: 'Weekly Digest',
                            description: 'Get a summary of your health insights every week',
                          },
                          {
                            key: 'reportUpdates',
                            label: 'Report Updates',
                            description: 'Be notified when new reports are processed',
                          },
                        ].map((notif) => (
                          <div key={notif.key} className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={preferences[notif.key as keyof typeof preferences] as boolean}
                              onChange={(e) =>
                                setPreferences({
                                  ...preferences,
                                  [notif.key]: e.target.checked,
                                })
                              }
                              disabled={notif.key !== 'notificationsEnabled' && !preferences.notificationsEnabled}
                              className="mt-1 h-5 w-5 text-indigo-600 rounded cursor-pointer"
                            />
                            <div>
                              <label className="block font-semibold text-slate-900 dark:text-white cursor-pointer">
                                {notif.label}
                              </label>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {notif.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Privacy & Consent */}
                    <div className="pb-6 border-b border-slate-200 dark:border-slate-700">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                        Privacy & Consent
                      </h3>

                      <div className="space-y-4">
                        {[
                          {
                            key: 'aiAnalysisConsent',
                            label: 'AI Analysis Consent',
                            description: 'Allow RxAnalyze to analyze your medical reports using AI',
                          },
                          {
                            key: 'dataStorageConsent',
                            label: 'Data Storage Consent',
                            description: 'Allow secure storage of your health data for continuity of care',
                          },
                        ].map((consent) => (
                          <div key={consent.key} className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={preferences[consent.key as keyof typeof preferences] as boolean}
                              onChange={(e) =>
                                setPreferences({
                                  ...preferences,
                                  [consent.key]: e.target.checked,
                                })
                              }
                              className="mt-1 h-5 w-5 text-indigo-600 rounded cursor-pointer"
                            />
                            <div>
                              <label className="block font-semibold text-slate-900 dark:text-white cursor-pointer">
                                {consent.label}
                              </label>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {consent.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Save Preferences Button */}
                    <div className="flex gap-3">
                      <button
                        onClick={async () => {
                          try {
                            setIsSaving(true);
                            await apiClient.patch('/profile/preferences', {
                              preferences: {
                                notifications_enabled: preferences.notificationsEnabled,
                                weekly_digest: preferences.weeklyDigest,
                                report_updates: preferences.reportUpdates,
                                ai_analysis_consent: preferences.aiAnalysisConsent,
                                data_storage_consent: preferences.dataStorageConsent,
                              },
                            });
                            addNotification('success', 'Preferences updated successfully!');
                          } catch (error: any) {
                            addNotification('error', 'Failed to save preferences');
                          } finally {
                            setIsSaving(false);
                          }
                        }}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition"
                      >
                        <Save className="h-4 w-4" />
                        {isSaving ? 'Saving...' : 'Save Preferences'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Data & Privacy Actions */}
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                    Data & Privacy Actions
                  </h3>

                  <div className="space-y-3">
                    <button
                      onClick={handleDataExport}
                      className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-semibold transition"
                    >
                      <span className="flex items-center gap-2">
                        <Download className="h-5 w-5" />
                        Download My Data (GDPR)
                      </span>
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <a
                      href="#"
                      className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-semibold transition"
                    >
                      <span>View Privacy Policy</span>
                      <ChevronRight className="h-5 w-5" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* ACCOUNT TAB */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                {/* Change Password */}
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <Lock className="h-6 w-6" />
                    Change Password
                  </h2>

                  <div className="space-y-4">
                    {/* Old Password */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.old ? 'text' : 'password'}
                          value={passwordForm.oldPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                          className="w-full px-4 py-2 pr-10 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, old: !showPassword.old })}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword.old ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* New Password */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.new ? 'text' : 'password'}
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          className="w-full px-4 py-2 pr-10 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword.new ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Must be at least 8 characters long
                      </p>
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.confirm ? 'text' : 'password'}
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          className="w-full px-4 py-2 pr-10 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword.confirm ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={handleChangePassword}
                      disabled={isSaving}
                      className="w-full mt-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition"
                    >
                      {isSaving ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </div>

                {/* Security Information */}
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                    Security Information
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Last Login</p>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {userProfile?.last_sign_in_at
                            ? new Date(userProfile.last_sign_in_at).toLocaleString()
                            : 'Never'}
                        </p>
                      </div>
                    </div>

                    <button className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-semibold transition">
                      View All Login Sessions
                    </button>

                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-sm text-blue-700 dark:text-blue-400">
                        <strong>Two-Factor Authentication:</strong> Coming soon. Enable an extra layer of security for your account.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Logout Section */}
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                    Sessions
                  </h3>

                  <button
                    onClick={handleLogoutAll}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 border border-orange-200 dark:border-orange-800 rounded-lg text-orange-700 dark:text-orange-400 font-semibold transition"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout All Devices
                  </button>
                </div>

                {/* Delete Account */}
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-4 flex items-center gap-2">
                    <Trash2 className="h-6 w-6" />
                    Danger Zone
                  </h3>

                  <p className="text-sm text-red-600 dark:text-red-300 mb-4">
                    Deleting your account is permanent. After 7 days, all your data will be permanently deleted.
                  </p>

                  {deleteConfirm ? (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                        Are you absolutely sure? This action cannot be undone.
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={handleDeleteAccount}
                          disabled={isSaving}
                          className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg transition"
                        >
                          {isSaving ? 'Deleting...' : 'Yes, Delete My Account'}
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(false)}
                          className="flex-1 px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold rounded-lg transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
                    >
                      <Trash2 className="h-5 w-5" />
                      Delete Account
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* HEALTH PROFILE TAB */}
            {activeTab === 'health' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                    Health Profile Summary
                  </h2>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Age</p>
                      <p className="text-3xl font-bold text-blue-900 dark:text-blue-200 mt-2">
                        {healthProfile?.age || '-'}
                      </p>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <p className="text-sm text-green-600 dark:text-green-400 font-medium">BMI</p>
                      <p className="text-3xl font-bold text-green-900 dark:text-green-200 mt-2">
                        {healthProfile?.bmi ? healthProfile.bmi.toFixed(1) : '-'}
                      </p>
                      {healthProfile?.bmi && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          {healthProfile.bmi < 18.5
                            ? 'Underweight'
                            : healthProfile.bmi < 25
                            ? 'Normal'
                            : healthProfile.bmi < 30
                            ? 'Overweight'
                            : 'Obese'}
                        </p>
                      )}
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                      <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">Member Since</p>
                      <p className="text-lg font-bold text-purple-900 dark:text-purple-200 mt-2">
                        {userProfile?.created_at
                          ? new Date(userProfile.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                          })
                          : '-'}
                      </p>
                    </div>
                  </div>

                  {/* Health Timeline Link */}
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                      Health Timeline
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      View your complete health history and medical reports over time.
                    </p>
                    <Link
                      href="/health-timeline"
                      className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
                    >
                      View Full Health Timeline
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>

                  {/* Recent Reports Link */}
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-6 mt-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                      Recent Reports
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      View your recent medical reports and analyses.
                    </p>
                    <Link
                      href="/reports"
                      className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
                    >
                      View All Reports
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
