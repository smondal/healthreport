'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, TrendingUp } from 'lucide-react';

interface DailyProgress {
  daily_targets: { calories: number; protein: number; carbs: number; fat: number };
  consumed: { calories: number; protein: number; carbs: number; fat: number };
  remaining: { calories: number; protein: number; carbs: number; fat: number };
  progress_percent: number;
  meal_count: number;
}

interface NutritionLog {
  id: string;
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
}

interface Props {
  token: string;
}

export default function NutritionTracker({ token }: Props) {
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [logs, setLogs] = useState<NutritionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
        const response = await fetch(`${API_URL}/api/v1/nutrition-logs/progress`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setProgress(data);
        }

        const logsResponse = await fetch(`${API_URL}/api/v1/nutrition-logs`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (logsResponse.ok) {
          const logsData = await logsResponse.json();
          setLogs(logsData.logs || []);
        }
      } catch (err) {
        setError('Failed to load nutrition data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (!progress) return <div className="text-center py-8 text-red-600">{error || 'No active diet plan'}</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-bold text-gray-900">Today's Progress</h3>
        </div>

        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Calories</span>
            <span className="text-sm font-bold text-gray-900">
              {Math.round(progress.consumed.calories)} / {progress.daily_targets.calories}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full ${
                progress.progress_percent <= 100 ? 'bg-green-500' : 'bg-orange-500'
              }`}
              style={{ width: `${Math.min(progress.progress_percent, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-1">
            {progress.remaining.calories > 0
              ? `${Math.round(progress.remaining.calories)} calories remaining`
              : `${Math.round(Math.abs(progress.remaining.calories))} calories over`}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Protein', consumed: progress.consumed.protein, target: progress.daily_targets.protein, unit: 'g' },
            { label: 'Carbs', consumed: progress.consumed.carbs, target: progress.daily_targets.carbs, unit: 'g' },
            { label: 'Fat', consumed: progress.consumed.fat, target: progress.daily_targets.fat, unit: 'g' },
            { label: 'Meals', consumed: progress.meal_count, target: 4, unit: '' }
          ].map((m) => (
            <div key={m.label} className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-600">{m.label}</p>
              <p className="text-lg font-bold text-gray-900">{Math.round(m.consumed)}{m.unit}</p>
              <p className="text-xs text-gray-500">/ {m.target}{m.unit}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-900">Today's Meals ({logs.length})</h3>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus className="h-4 w-4" />
            Add Meal
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No meals logged yet</p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div>
                  <p className="font-medium text-gray-900">{log.meal_name}</p>
                  <p className="text-sm text-gray-600">
                    {Math.round(log.calories)} cal • P: {Math.round(log.protein)}g C: {Math.round(log.carbs)}g F: {Math.round(log.fat)}g
                  </p>
                </div>
                <button className="text-red-600 hover:text-red-700 transition">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
