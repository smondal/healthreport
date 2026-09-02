'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Upload, Leaf, Apple, Utensils, Flame, Users, ChevronDown } from 'lucide-react';
import { useTranslations } from '@/lib/useTranslations';
import { useAuth } from '@/lib/auth';
import Header from '@/app/components/Header';
import LanguageSelector from '@/app/components/LanguageSelector';

interface DietPlan {
  id: string;
  title: string;
  description: string;
  diet_type: string;
  difficulty_level: string;
  daily_calories: number;
  macro_breakdown: {
    protein_percent: number;
    carbs_percent: number;
    fat_percent: number;
  };
  foods_to_eat: Array<{
    name: string;
    reason: string;
    servings_per_week: number;
  }>;
  foods_to_avoid: Array<{
    name: string;
    reason: string;
  }>;
  sample_meals: Array<{
    meal_type: string;
    description: string;
    calories: number;
    macros: {
      protein: number;
      carbs: number;
      fat: number;
    };
  }>;
  health_tips: string;
  created_at: string;
}

interface FamilyMember {
  id: string;
  name: string;
  display_name: string;
  age?: number;
  is_primary?: boolean;
}

export default function DietPlansPage() {
  const { t, language } = useTranslations();
  const { token } = useAuth();
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasReports, setHasReports] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Fetch family members on mount
  useEffect(() => {
    fetchFamilyMembers();
  }, [token]);

  // Fetch diet plan when selected member changes
  useEffect(() => {
    if (selectedMemberId) {
      fetchDietPlan();
    }
  }, [selectedMemberId]);

  const fetchFamilyMembers = async () => {
    try {
      if (!token) return;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/family-members`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch family members');

      const data = await response.json();
      const members = data.family_members || [];
      setFamilyMembers(members);

      // Auto-select first member
      if (members.length > 0) {
        const primaryMember = members.find((m: FamilyMember) => m.is_primary) || members[0];
        setSelectedMemberId(primaryMember.id);
        setSelectedMember(primaryMember);
      }
    } catch (err) {
      console.error('Error fetching family members:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDietPlan = async () => {
    try {
      if (!token || !selectedMemberId) return;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/family-members/${selectedMemberId}/diet-plan`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        setHasReports(false);
        setDietPlan(null);
        return;
      }

      const data = await response.json();
      setDietPlan(data);
      setHasReports(true);
    } catch (err) {
      console.error('Error fetching diet plan:', err);
      setHasReports(false);
      setDietPlan(null);
    }
  };

  const handleSelectMember = (member: FamilyMember) => {
    setSelectedMemberId(member.id);
    setSelectedMember(member);
    setIsOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <Header title="Personalized Diet Plans" description="Nutrition recommendations based on your health data" />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Family Member Selector */}
        <div className="mb-8">
          <div className="relative inline-block w-full max-w-xs">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg flex items-center justify-between hover:border-green-400 dark:hover:border-green-600 transition"
            >
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {selectedMember?.name || 'Select member'}
                </span>
              </div>
              <ChevronDown className={`h-4 w-4 text-gray-400 transition ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-50">
                {familyMembers.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => handleSelectMember(member)}
                    className={`w-full text-left px-4 py-3 hover:bg-green-50 dark:hover:bg-green-900/20 transition border-b border-gray-100 dark:border-slate-700 last:border-b-0 ${
                      selectedMember?.id === member.id ? 'bg-green-50 dark:bg-green-900/20' : ''
                    }`}
                  >
                    <p className="font-medium text-gray-900 dark:text-white">{member.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {member.display_name} {member.age && `• ${member.age} years`}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* No Reports State */}
        {!hasReports ? (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-12 text-center">
            <Leaf className="h-20 w-20 text-green-500 dark:text-green-400 mx-auto opacity-50 mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">No Diet Plan Yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Upload a medical report for {selectedMember?.name} to get a personalized nutrition plan
            </p>

            <Link
              href="/reports/upload"
              className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-lg transition"
            >
              <Upload className="h-5 w-5 mr-2" />
              Upload Medical Report
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </div>
        ) : dietPlan ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-8">
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">{dietPlan.title}</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{dietPlan.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Diet Type</p>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400 capitalize">
                    {dietPlan.diet_type.replace(/_/g, ' ')}
                  </p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Daily Calories</p>
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{dietPlan.daily_calories}</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Difficulty</p>
                  <p className="text-lg font-bold text-purple-600 dark:text-purple-400 capitalize">{dietPlan.difficulty_level}</p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Created</p>
                  <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {new Date(dietPlan.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Macronutrients */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-8">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Macronutrients</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Protein', percent: dietPlan.macro_breakdown.protein_percent, color: 'red' },
                  { label: 'Carbs', percent: dietPlan.macro_breakdown.carbs_percent, color: 'blue' },
                  { label: 'Fat', percent: dietPlan.macro_breakdown.fat_percent, color: 'yellow' },
                ].map((macro) => (
                  <div key={macro.label} className="text-center">
                    <div className={`inline-flex items-center justify-center h-24 w-24 rounded-full bg-${macro.color}-100 dark:bg-${macro.color}-900/20 mb-3`}>
                      <span className={`text-2xl font-bold text-${macro.color}-600 dark:text-${macro.color}-400`}>
                        {macro.percent}%
                      </span>
                    </div>
                    <p className="font-semibold text-gray-800 dark:text-white">{macro.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Foods to Eat */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-8">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                <Apple className="h-6 w-6 text-green-600 dark:text-green-400" />
                Foods to Eat
              </h3>
              <div className="space-y-3">
                {dietPlan.foods_to_eat.map((food, idx) => (
                  <div key={idx} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="font-semibold text-gray-800 dark:text-white">{food.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{food.reason}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">Servings/week: {food.servings_per_week}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Foods to Avoid */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-8">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                <Flame className="h-6 w-6 text-red-600 dark:text-red-400" />
                Foods to Avoid
              </h3>
              <div className="space-y-3">
                {dietPlan.foods_to_avoid.map((food, idx) => (
                  <div key={idx} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="font-semibold text-gray-800 dark:text-white">{food.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{food.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Meals */}
            {dietPlan.sample_meals && dietPlan.sample_meals.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-8">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                  <Utensils className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  Sample Meals
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dietPlan.sample_meals.map((meal, idx) => (
                    <div key={idx} className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="font-semibold text-gray-800 dark:text-white capitalize">{meal.meal_type}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{meal.description}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">{meal.calories} calories</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Health Tips */}
            {dietPlan.health_tips && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-8">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Health Tips</h3>
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{dietPlan.health_tips}</p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
