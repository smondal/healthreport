'use client';

import React, { useEffect, useState } from 'react';
import { ChevronRight, Clock, Flame } from 'lucide-react';

interface Meal {
  meal_id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  time_of_day: string;
}

interface DayPlan {
  day: string;
  meals: Meal[];
  daily_calories: number;
  daily_protein: number;
  daily_carbs: number;
  daily_fat: number;
}

interface Props {
  token: string;
  dietPlanId: string;
}

export default function MealPlanView({ token, dietPlanId }: Props) {
  const [weeklyPlan, setWeeklyPlan] = useState<DayPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !dietPlanId) return;

    const fetchPlan = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
        const response = await fetch(`${API_URL}/api/v1/diet-plans/${dietPlanId}/weekly-plan`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch meal plan');
        const data = await response.json();
        setWeeklyPlan(data.weekly_plan || []);
      } catch (err) {
        setError('Failed to load meal plan');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [token, dietPlanId]);

  if (loading) return <div className="text-center py-8">Loading meal plan...</div>;
  if (error) return <div className="text-center py-8 text-red-600">{error}</div>;
  if (weeklyPlan.length === 0) return <div className="text-center py-8 text-gray-600">No meal plan available</div>;

  const currentDay = weeklyPlan[selectedDay];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="space-y-6">
      {/* Day Selector */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <p className="text-sm font-semibold text-gray-600 uppercase mb-3">Select Day</p>
        <div className="grid grid-cols-7 gap-2">
          {days.map((day, idx) => (
            <button
              key={day}
              onClick={() => setSelectedDay(idx)}
              className={`py-2 px-1 rounded-lg font-medium text-sm transition ${
                selectedDay === idx
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4">{currentDay.day}'s Meal Plan</h3>
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4">
            <Flame className="h-5 w-5 text-red-600 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{currentDay.daily_calories}</p>
            <p className="text-sm text-gray-600">Calories</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <span className="text-2xl mb-2 block">🥗</span>
            <p className="text-2xl font-bold text-gray-900">{Math.round(currentDay.daily_protein)}g</p>
            <p className="text-sm text-gray-600">Protein</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <span className="text-2xl mb-2 block">🍞</span>
            <p className="text-2xl font-bold text-gray-900">{Math.round(currentDay.daily_carbs)}g</p>
            <p className="text-sm text-gray-600">Carbs</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <span className="text-2xl mb-2 block">🥑</span>
            <p className="text-2xl font-bold text-gray-900">{Math.round(currentDay.daily_fat)}g</p>
            <p className="text-sm text-gray-600">Fat</p>
          </div>
        </div>
      </div>

      {/* Meals */}
      <div className="space-y-4">
        <h4 className="font-bold text-gray-900">Meals</h4>
        {currentDay.meals.map((meal, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <p className="text-sm font-semibold text-gray-600 uppercase">{meal.time_of_day}</p>
                </div>
                <h4 className="text-lg font-bold text-gray-900">{meal.name}</h4>
              </div>
              <span className="text-sm font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full">
                {meal.calories} cal
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-200">
              <div>
                <p className="text-xs text-gray-600">Protein</p>
                <p className="font-bold text-gray-900">{Math.round(meal.protein)}g</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Carbs</p>
                <p className="font-bold text-gray-900">{Math.round(meal.carbs)}g</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Fat</p>
                <p className="font-bold text-gray-900">{Math.round(meal.fat)}g</p>
              </div>
            </div>

            {meal.ingredients.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Ingredients</p>
                <div className="flex flex-wrap gap-2">
                  {meal.ingredients.slice(0, 5).map((ingredient, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {ingredient}
                    </span>
                  ))}
                  {meal.ingredients.length > 5 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      +{meal.ingredients.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
