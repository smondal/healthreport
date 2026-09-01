'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTranslations } from '@/lib/useTranslations';
import { ArrowLeft, Upload, Leaf, Apple, Utensils, Flame, ShoppingCart, Clock, AlertCircle, ChevronDown } from 'lucide-react';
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

export default function ReportDietPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token } = useAuth();
  const { language } = useTranslations();
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calorieInput, setCalorieInput] = useState<number>(2000);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    calculator: true,
    shopping: false,
    prep: false,
  });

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
        setCalorieInput(data.daily_calories);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load diet plan');
      } finally {
        setLoading(false);
      }
    };

    fetchDietPlan();
  }, [token, params.id]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const calculateMacros = (calories: number) => {
    if (!dietPlan) return null;
    const proteinCals = calories * (dietPlan.macro_breakdown.protein_percent / 100);
    const carbsCals = calories * (dietPlan.macro_breakdown.carbs_percent / 100);
    const fatCals = calories * (dietPlan.macro_breakdown.fat_percent / 100);

    return {
      protein: Math.round(proteinCals / 4),
      carbs: Math.round(carbsCals / 4),
      fat: Math.round(fatCals / 9),
    };
  };

  const getShoppingList = () => {
    if (!dietPlan) return [];
    return dietPlan.foods_to_eat.map(food => ({
      ...food,
      checked: false,
    }));
  };

  const getMealPrepTips = () => {
    return [
      "Prepare meals 2-3 days in advance for convenience",
      "Store prepared meals in glass containers for freshness",
      "Label containers with date and contents",
      "Portion out snacks into small containers",
      "Wash and chop vegetables immediately after shopping",
      "Cook proteins in bulk and portion them",
      "Keep healthy snacks visible and ready",
      "Use freezer for batch-cooked meals"
    ];
  };

  const macros = calculateMacros(calorieInput);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
            HealthReport
          </Link>
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-slate-600 hover:text-emerald-600 font-medium transition">
              Dashboard
            </Link>
            <Link href="/reports" className="text-slate-600 hover:text-emerald-600 font-medium transition">
              Reports
            </Link>
            <LanguageSelector />
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link
          href={`/reports/${params.id}`}
          className="text-emerald-600 hover:text-emerald-700 font-medium mb-8 inline-flex items-center gap-2 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Report
        </Link>

        {/* Error state */}
        {error && (
          <div className="mb-8 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-orange-800">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600"></div>
            <p className="mt-4 text-slate-600 font-medium">Loading personalized diet plan...</p>
          </div>
        )}

        {/* Diet Plan Content */}
        {!loading && dietPlan && (
          <div className="space-y-6">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white">
              <h1 className="text-4xl font-bold mb-3">{dietPlan.title}</h1>
              <p className="text-emerald-50 text-lg mb-6">{dietPlan.description}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-emerald-50 text-sm font-medium uppercase tracking-wider">Diet Type</p>
                  <p className="text-2xl font-bold mt-2 capitalize">{dietPlan.diet_type.replace(/_/g, ' ')}</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-emerald-50 text-sm font-medium uppercase tracking-wider">Daily Calories</p>
                  <p className="text-2xl font-bold mt-2">{dietPlan.daily_calories}</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-emerald-50 text-sm font-medium uppercase tracking-wider">Difficulty</p>
                  <p className="text-2xl font-bold mt-2 capitalize">{dietPlan.difficulty_level}</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-emerald-50 text-sm font-medium uppercase tracking-wider">Created</p>
                  <p className="text-2xl font-bold mt-2">{new Date(dietPlan.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Interactive Calorie Calculator */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <button
                onClick={() => toggleSection('calculator')}
                className="w-full px-8 py-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white flex items-center justify-between hover:from-blue-600 hover:to-blue-700 transition"
              >
                <div className="flex items-center gap-3">
                  <Flame className="h-6 w-6" />
                  <span className="text-xl font-bold">Calorie & Macro Calculator</span>
                </div>
                <ChevronDown className={`h-6 w-6 transition-transform ${expandedSections.calculator ? 'rotate-180' : ''}`} />
              </button>

              {expandedSections.calculator && (
                <div className="p-8">
                  <div className="mb-8">
                    <label className="block text-sm font-bold text-slate-700 mb-4">
                      Adjust Daily Calories
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="1200"
                        max="3500"
                        value={calorieInput}
                        onChange={(e) => setCalorieInput(Number(e.target.value))}
                        className="flex-1 h-3 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <div className="text-3xl font-bold text-blue-600 min-w-fit">{calorieInput} cal</div>
                    </div>
                    <p className="text-sm text-slate-500 mt-2">Range: 1200 - 3500 calories</p>
                  </div>

                  {macros && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border-2 border-red-300">
                        <p className="text-red-600 font-bold text-sm uppercase tracking-wider mb-2">Protein</p>
                        <p className="text-4xl font-bold text-red-700">{macros.protein}g</p>
                        <p className="text-sm text-red-600 mt-2">{dietPlan.macro_breakdown.protein_percent}% of calories</p>
                      </div>
                      <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border-2 border-amber-300">
                        <p className="text-amber-600 font-bold text-sm uppercase tracking-wider mb-2">Carbs</p>
                        <p className="text-4xl font-bold text-amber-700">{macros.carbs}g</p>
                        <p className="text-sm text-amber-600 mt-2">{dietPlan.macro_breakdown.carbs_percent}% of calories</p>
                      </div>
                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 border-2 border-yellow-300">
                        <p className="text-yellow-600 font-bold text-sm uppercase tracking-wider mb-2">Fat</p>
                        <p className="text-4xl font-bold text-yellow-700">{macros.fat}g</p>
                        <p className="text-sm text-yellow-600 mt-2">{dietPlan.macro_breakdown.fat_percent}% of calories</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Macronutrient Visualization */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Leaf className="h-6 w-6 text-emerald-600" />
                Macronutrient Breakdown
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Protein', percent: dietPlan.macro_breakdown.protein_percent, color: 'from-red-400 to-red-600', bg: 'from-red-50 to-red-100' },
                  { label: 'Carbs', percent: dietPlan.macro_breakdown.carbs_percent, color: 'from-amber-400 to-amber-600', bg: 'from-amber-50 to-amber-100' },
                  { label: 'Fat', percent: dietPlan.macro_breakdown.fat_percent, color: 'from-yellow-400 to-yellow-600', bg: 'from-yellow-50 to-yellow-100' },
                ].map((macro) => (
                  <div key={macro.label} className={`bg-gradient-to-br ${macro.bg} rounded-xl p-6 text-center`}>
                    <div className={`inline-flex items-center justify-center h-32 w-32 rounded-full bg-gradient-to-r ${macro.color} mb-4 shadow-lg`}>
                      <span className="text-4xl font-bold text-white">{macro.percent}%</span>
                    </div>
                    <p className="font-bold text-slate-900 text-lg">{macro.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Meals */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Utensils className="h-6 w-6 text-emerald-600" />
                Sample Daily Meals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dietPlan.sample_meals.map((meal, idx) => (
                  <div key={idx} className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-6 border-2 border-slate-200 hover:shadow-lg transition">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-bold text-lg text-slate-900">{meal.meal_type}</p>
                        <p className="text-slate-600 text-sm mt-1">{meal.description}</p>
                      </div>
                      <span className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap ml-2">
                        {meal.calories} cal
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm text-slate-600 pt-4 border-t-2 border-slate-200">
                      <div>
                        <span className="font-bold text-red-600">{meal.macros.protein}g</span> Protein
                      </div>
                      <div>
                        <span className="font-bold text-amber-600">{meal.macros.carbs}g</span> Carbs
                      </div>
                      <div>
                        <span className="font-bold text-yellow-600">{meal.macros.fat}g</span> Fat
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Foods to Eat & Avoid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Foods to Eat */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-6">
                  <h3 className="text-2xl font-bold flex items-center gap-2">
                    <Apple className="h-6 w-6" />
                    Foods to Eat
                  </h3>
                </div>
                <div className="p-8 space-y-4">
                  {dietPlan.foods_to_eat.map((food, idx) => (
                    <div key={idx} className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border-l-4 border-green-600">
                      <p className="font-bold text-slate-900 text-lg">{food.name}</p>
                      <p className="text-slate-600 text-sm mt-1">{food.reason}</p>
                      <p className="text-green-600 font-semibold text-xs mt-2 uppercase tracking-wider">
                        {food.servings_per_week}× per week
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Foods to Avoid */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-6">
                  <h3 className="text-2xl font-bold flex items-center gap-2">
                    <Flame className="h-6 w-6" />
                    Foods to Avoid
                  </h3>
                </div>
                <div className="p-8 space-y-4">
                  {dietPlan.foods_to_avoid.map((food, idx) => (
                    <div key={idx} className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl p-4 border-l-4 border-red-600">
                      <p className="font-bold text-slate-900 text-lg">{food.name}</p>
                      <p className="text-slate-600 text-sm mt-1">{food.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Shopping List */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <button
                onClick={() => toggleSection('shopping')}
                className="w-full px-8 py-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white flex items-center justify-between hover:from-purple-600 hover:to-purple-700 transition"
              >
                <div className="flex items-center gap-3">
                  <ShoppingCart className="h-6 w-6" />
                  <span className="text-xl font-bold">Shopping List</span>
                </div>
                <ChevronDown className={`h-6 w-6 transition-transform ${expandedSections.shopping ? 'rotate-180' : ''}`} />
              </button>

              {expandedSections.shopping && (
                <div className="p-8">
                  <p className="text-slate-600 mb-6">Print this list or save it to your phone for shopping</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {getShoppingList().map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition">
                        <input type="checkbox" className="mt-1 w-5 h-5 cursor-pointer accent-purple-600" />
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-sm text-slate-600 mt-1">{item.reason}</p>
                          <p className="text-xs text-purple-600 font-medium mt-2">{item.servings_per_week}× weekly</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Meal Prep Tips */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <button
                onClick={() => toggleSection('prep')}
                className="w-full px-8 py-6 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white flex items-center justify-between hover:from-indigo-600 hover:to-indigo-700 transition"
              >
                <div className="flex items-center gap-3">
                  <Clock className="h-6 w-6" />
                  <span className="text-xl font-bold">Meal Prep Tips</span>
                </div>
                <ChevronDown className={`h-6 w-6 transition-transform ${expandedSections.prep ? 'rotate-180' : ''}`} />
              </button>

              {expandedSections.prep && (
                <div className="p-8">
                  <div className="space-y-3">
                    {getMealPrepTips().map((tip, idx) => (
                      <div key={idx} className="flex gap-4 p-4 bg-indigo-50 rounded-lg border-l-4 border-indigo-500">
                        <div className="flex-shrink-0">
                          <div className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-600 text-white text-sm font-bold">
                            {idx + 1}
                          </div>
                        </div>
                        <p className="text-slate-700 font-medium pt-0.5">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Health Tips */}
            {dietPlan.health_tips && (
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl shadow-lg p-8 text-white">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  💡 Personalized Health Tips
                </h2>
                <div className="space-y-3">
                  {dietPlan.health_tips.split('\n').map((tip, idx) => (
                    tip.trim() && (
                      <div key={idx} className="flex gap-3 items-start">
                        <span className="text-xl">✓</span>
                        <p className="text-emerald-50 leading-relaxed">{tip}</p>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center mb-8 pt-4">
              <Link
                href={`/reports/${params.id}`}
                className="px-8 py-4 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white font-bold rounded-lg transition flex items-center gap-2 shadow-lg"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Report
              </Link>
              <button
                onClick={() => window.print()}
                className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold rounded-lg transition shadow-lg"
              >
                🖨️ Print Plan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
