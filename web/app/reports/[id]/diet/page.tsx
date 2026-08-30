'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { ArrowLeft, Upload, Leaf, Apple, Utensils, Flame } from 'lucide-react';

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

export default function ReportDietPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token } = useAuth();
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (!token || !params.id) return;

    const fetchDietPlan = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${params.id}/diet-plan`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.status === 404) {
          setError('No diet plan found for this report. Please wait for the report to finish processing.');
          setLoading(false);
          return;
        }

        if (!response.ok) throw new Error('Failed to fetch diet plan');

        const data = await response.json();
        setDietPlan(data);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load diet plan');
      } finally {
        setLoading(false);
      }
    };

    fetchDietPlan();
  }, [token, params.id]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold text-indigo-600">
            MedLens
          </Link>
          <div className="flex gap-4">
            <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600">
              Dashboard
            </Link>
            <Link href="/reports" className="text-slate-600 hover:text-indigo-600">
              Reports
            </Link>
            <Link href="/diet" className="text-slate-600 hover:text-indigo-600">
              All Diet Plans
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link
          href={`/reports/${params.id}`}
          className="text-indigo-600 hover:underline mb-8 inline-flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Report
        </Link>

        {/* Error state */}
        {error && (
          <div className="mb-8 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-orange-800">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <p className="mt-4 text-gray-600">Loading personalized diet plan...</p>
          </div>
        )}

        {/* Diet Plan Content */}
        {!loading && dietPlan && (
          <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h1 className="text-4xl font-bold text-gray-800 mb-3">{dietPlan.title}</h1>
              <p className="text-gray-600 mb-6">{dietPlan.description}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase">Diet Type</p>
                  <p className="text-lg font-bold text-green-600 capitalize mt-2">
                    {dietPlan.diet_type.replace(/_/g, ' ')}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase">Daily Calories</p>
                  <p className="text-lg font-bold text-blue-600 mt-2">{dietPlan.daily_calories}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase">Difficulty</p>
                  <p className="text-lg font-bold text-purple-600 capitalize mt-2">
                    {dietPlan.difficulty_level}
                  </p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase">Created</p>
                  <p className="text-lg font-bold text-orange-600 mt-2">
                    {new Date(dietPlan.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Macronutrients */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Macronutrient Breakdown</h2>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Protein', percent: dietPlan.macro_breakdown.protein_percent, color: 'red' },
                  { label: 'Carbs', percent: dietPlan.macro_breakdown.carbs_percent, color: 'blue' },
                  { label: 'Fat', percent: dietPlan.macro_breakdown.fat_percent, color: 'yellow' },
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

            {/* Sample Meals */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Sample Daily Meals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dietPlan.sample_meals.map((meal, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-semibold text-gray-800">{meal.meal_type}</p>
                      <span className="text-sm font-bold text-orange-600">{meal.calories} cal</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{meal.description}</p>
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Protein: {meal.macros.protein}g | Carbs: {meal.macros.carbs}g | Fat: {meal.macros.fat}g</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Foods to Eat and Avoid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Foods to Eat */}
              <div className="bg-white rounded-lg shadow-md p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <Apple className="h-5 w-5 text-green-500 mr-2" />
                  Foods to Eat
                </h3>
                <div className="space-y-3">
                  {dietPlan.foods_to_eat.map((food, idx) => (
                    <div key={idx} className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                      <p className="font-semibold text-gray-800">{food.name}</p>
                      <p className="text-sm text-gray-600 mt-1">{food.reason}</p>
                      <p className="text-xs text-gray-500 mt-2 font-medium">{food.servings_per_week}x per week</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Foods to Avoid */}
              <div className="bg-white rounded-lg shadow-md p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <Flame className="h-5 w-5 text-red-500 mr-2" />
                  Foods to Avoid
                </h3>
                <div className="space-y-3">
                  {dietPlan.foods_to_avoid.map((food, idx) => (
                    <div key={idx} className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
                      <p className="font-semibold text-gray-800">{food.name}</p>
                      <p className="text-sm text-gray-600 mt-1">{food.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Health Tips */}
            {dietPlan.health_tips && (
              <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <Leaf className="h-5 w-5 text-green-500 mr-2" />
                  Personalized Health Tips
                </h2>
                <div className="space-y-3 bg-green-50 rounded-lg p-6">
                  {dietPlan.health_tips.split('\n').map((tip, idx) => (
                    tip.trim() && (
                      <div key={idx} className="flex gap-3">
                        <span className="text-green-600 font-bold">✓</span>
                        <p className="text-gray-700 leading-relaxed">{tip}</p>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {/* Back to Report */}
            <div className="flex gap-4 justify-center mb-8">
              <Link
                href={`/reports/${params.id}`}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition inline-flex items-center gap-2"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Report
              </Link>
              <Link
                href="/diet"
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition"
              >
                View All Plans
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
