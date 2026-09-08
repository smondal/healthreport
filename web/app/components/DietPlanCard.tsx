'use client';

import React from 'react';
import { Apple, Flame, Pill, TrendingUp } from 'lucide-react';

interface DietPlan {
  id: string;
  goal: string;
  health_conditions: string[];
  dietary_restrictions: string[];
  daily_calories: number;
  protein_target: number;
  carbs_target: number;
  fat_target: number;
  created_at: string;
}

interface Props {
  plan: DietPlan;
  onSelect: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function DietPlanCard({ plan, onSelect, onDelete }: Props) {
  const getGoalEmoji = (goal: string) => {
    const emojis: Record<string, string> = {
      weight_loss: '📉',
      muscle_gain: '💪',
      blood_sugar_control: '🩺',
      heart_health: '❤️',
      general_wellness: '⭐'
    };
    return emojis[goal] || '🎯';
  };

  const getGoalLabel = (goal: string) => {
    const labels: Record<string, string> = {
      weight_loss: 'Weight Loss',
      muscle_gain: 'Muscle Gain',
      blood_sugar_control: 'Blood Sugar Control',
      heart_health: 'Heart Health',
      general_wellness: 'General Wellness'
    };
    return labels[goal] || goal;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition cursor-pointer" onClick={() => onSelect(plan.id)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-3xl mr-2">{getGoalEmoji(plan.goal)}</span>
          <h3 className="text-lg font-bold text-gray-900 inline">{getGoalLabel(plan.goal)}</h3>
        </div>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(plan.id);
            }}
            className="text-gray-400 hover:text-red-600 transition"
          >
            ✕
          </button>
        )}
      </div>

      {plan.health_conditions.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-gray-600 uppercase">Health Conditions</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {plan.health_conditions.map((condition) => (
              <span key={condition} className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                {condition}
              </span>
            ))}
          </div>
        </div>
      )}

      {plan.dietary_restrictions.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-600 uppercase">Restrictions</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {plan.dietary_restrictions.map((restriction) => (
              <span key={restriction} className="px-3 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                {restriction}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 pt-4 border-t border-gray-200">
        <div className="text-center">
          <Flame className="h-4 w-4 text-red-600 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900">{plan.daily_calories}</p>
          <p className="text-xs text-gray-600">cal/day</p>
        </div>
        <div className="text-center">
          <Pill className="h-4 w-4 text-red-600 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900">{Math.round(plan.protein_target)}g</p>
          <p className="text-xs text-gray-600">protein</p>
        </div>
        <div className="text-center">
          <TrendingUp className="h-4 w-4 text-blue-600 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900">{Math.round(plan.carbs_target)}g</p>
          <p className="text-xs text-gray-600">carbs</p>
        </div>
        <div className="text-center">
          <Apple className="h-4 w-4 text-yellow-600 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900">{Math.round(plan.fat_target)}g</p>
          <p className="text-xs text-gray-600">fat</p>
        </div>
      </div>
    </div>
  );
}
