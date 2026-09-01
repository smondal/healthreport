'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Upload, Leaf, Apple, Utensils, Flame } from 'lucide-react';
import { useTranslations } from '@/lib/useTranslations';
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

export default function DietPlansPage() {
  const { t, language } = useTranslations();
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDiet, setSelectedDiet] = useState<DietPlan | null>(null);
  const [hasReports, setHasReports] = useState(true);

  useEffect(() => {
    fetchDietPlans();
  }, []);

  const fetchDietPlans = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');

      if (!token) {
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/diet-plans`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch');

      const data = await response.json();
      setDietPlans(data);
      setHasReports(data.length > 0);
      if (data.length > 0) {
        setSelectedDiet(data[0]);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="mt-4 text-gray-600">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (!hasReports) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">{t('dietPlan')}</h1>
              <p className="text-gray-600">Get personalized nutrition based on your medical reports</p>
            </div>
            <LanguageSelector currentLanguage="english" />
          </div>

          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <Leaf className="h-20 w-20 text-green-500 mx-auto opacity-50 mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{t('noReportsYet')}</h2>
            <p className="text-gray-600 mb-8">Upload a medical report to get a personalized nutrition plan</p>

            <Link
              href="/reports/upload"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition"
            >
              <Upload className="h-5 w-5 mr-2" />
              {t('uploadNow')}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <h1 className="text-4xl font-bold text-gray-800">{t('dietPlan')}</h1>
          <LanguageSelector currentLanguage="english" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-4 sticky top-8">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Plans</h2>
              <div className="space-y-2">
                {dietPlans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedDiet(plan)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition ${
                      selectedDiet?.id === plan.id
                        ? 'bg-green-100 border-l-4 border-green-500'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <p className="font-semibold text-sm">{plan.title}</p>
                    <p className="text-xs text-gray-500">{plan.daily_calories} cal/day</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedDiet && (
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-3">{selectedDiet.title}</h2>
                <p className="text-gray-600 mb-6">{selectedDiet.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 uppercase">{t('dietType')}</p>
                    <p className="text-lg font-bold text-green-600 capitalize">
                      {selectedDiet.diet_type.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 uppercase">{t('dailyCalories')}</p>
                    <p className="text-lg font-bold text-blue-600">{selectedDiet.daily_calories}</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 uppercase">Difficulty</p>
                    <p className="text-lg font-bold text-purple-600 capitalize">{selectedDiet.difficulty_level}</p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500 uppercase">Created</p>
                    <p className="text-lg font-bold text-orange-600">
                      {new Date(selectedDiet.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Macronutrients</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Protein', percent: selectedDiet.macro_breakdown.protein_percent, color: 'red' },
                    { label: 'Carbs', percent: selectedDiet.macro_breakdown.carbs_percent, color: 'blue' },
                    { label: 'Fat', percent: selectedDiet.macro_breakdown.fat_percent, color: 'yellow' },
                  ].map((macro) => (
                    <div key={macro.label} className="text-center">
                      <div className={`inline-flex items-center justify-center h-24 w-24 rounded-full bg-${macro.color}-100 mb-3`}>
                        <span className={`text-2xl font-bold text-${macro.color}-600`}>{macro.percent}%</span>
                      </div>
                      <p className="font-semibold text-gray-800">{macro.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Sample Meals</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedDiet.sample_meals.map((meal, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <p className="font-semibold text-gray-800">{meal.meal_type}</p>
                      <p className="text-sm text-gray-600 mt-1">{meal.description}</p>
                      <div className="mt-3 flex justify-between text-sm">
                        <span className="font-semibold text-orange-600">{meal.calories} cal</span>
                        <span className="text-gray-500">P: {meal.macros.protein}g | C: {meal.macros.carbs}g | F: {meal.macros.fat}g</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-md p-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <Apple className="h-5 w-5 text-green-500 mr-2" />
                    {t('foodsToEat')}
                  </h3>
                  <div className="space-y-3">
                    {selectedDiet.foods_to_eat.map((food, idx) => (
                      <div key={idx} className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                        <p className="font-semibold text-gray-800">{food.name}</p>
                        <p className="text-sm text-gray-600 mt-1">{food.reason}</p>
                        <p className="text-xs text-gray-500 mt-2">{food.servings_per_week}x per week</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <Flame className="h-5 w-5 text-red-500 mr-2" />
                    {t('foodsToAvoid')}
                  </h3>
                  <div className="space-y-3">
                    {selectedDiet.foods_to_avoid.map((food, idx) => (
                      <div key={idx} className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
                        <p className="font-semibold text-gray-800">{food.name}</p>
                        <p className="text-sm text-gray-600 mt-1">{food.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {selectedDiet.health_tips && (
                <div className="bg-white rounded-lg shadow-md p-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">💡 {t('healthTips')}</h3>
                  <div className="space-y-2">
                    {selectedDiet.health_tips.split('\n').map((tip, idx) => (
                      tip.trim() && <p key={idx} className="text-gray-700 leading-relaxed">{tip}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
