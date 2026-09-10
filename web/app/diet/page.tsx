'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChefHat, Plus, Upload, Leaf, ArrowRight } from 'lucide-react';
import Header from '@/app/components/Header';
import DietPlanCard from '@/app/components/DietPlanCard';
import NutritionTracker from '@/app/components/NutritionTracker';
import MealPlanView from '@/app/components/MealPlanView';
import FoodsSearch from '@/app/components/FoodsSearch';
import ReportUploadModal from '@/app/components/ReportUploadModal';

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

export default function DietPage() {
  const [token, setToken] = useState<string | null>(null);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'plans' | 'tracker' | 'weekly' | 'foods'>('plans');
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('auth_token');
    if (!stored) {
      router.push('/');
      return;
    }
    setToken(stored);
  }, [router]);

  useEffect(() => {
    if (!token) return;

    const fetchPlans = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
        const response = await fetch(`${API_URL}/api/v1/diet-plans`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch diet plans');
        const data = await response.json();
        setDietPlans(data.diet_plans || []);
        if (data.diet_plans?.length > 0) {
          setSelectedPlanId(data.diet_plans[0].id);
        }
      } catch (err) {
        setError('Failed to load diet plans');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, [token]);

  if (!token) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <ChefHat className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Diet Guidance</h1>
          </div>
          <p className="text-gray-600">
            Personalized nutrition plans based on your health metrics and goals
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-gray-200">
          <div className="flex gap-8">
            {[
              { id: 'plans', label: 'Diet Plans', icon: '📋' },
              { id: 'tracker', label: 'Nutrition Tracker', icon: '📊' },
              { id: 'weekly', label: 'Weekly Meals', icon: '🍽️' },
              { id: 'foods', label: 'Food Database', icon: '🥗' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Diet Plans Tab */}
          {activeTab === 'plans' && (
            <div>
              {loading ? (
                <div className="text-center py-12">Loading diet plans...</div>
              ) : error ? (
                <div className="text-center py-12 text-red-600">{error}</div>
              ) : dietPlans.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <Leaf className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No diet plans yet</p>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                  >
                    <Upload className="h-5 w-5" />
                    Upload Report to Create Plan
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dietPlans.map((plan) => (
                    <DietPlanCard
                      key={plan.id}
                      plan={plan}
                      onSelect={() => {
                        setSelectedPlanId(plan.id);
                        setActiveTab('tracker');
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Nutrition Tracker Tab */}
          {activeTab === 'tracker' && (
            <>
              {selectedPlanId ? (
                <NutritionTracker token={token} />
              ) : (
                <div className="text-center py-12 text-gray-600">
                  Please create or select a diet plan first
                </div>
              )}
            </>
          )}

          {/* Weekly Meals Tab */}
          {activeTab === 'weekly' && (
            <>
              {selectedPlanId ? (
                <MealPlanView token={token} dietPlanId={selectedPlanId} />
              ) : (
                <div className="text-center py-12 text-gray-600">
                  Please create or select a diet plan first
                </div>
              )}
            </>
          )}

          {/* Foods Database Tab */}
          {activeTab === 'foods' && <FoodsSearch token={token} />}
        </div>

        {/* Upload Modal */}
        <ReportUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            // Refresh diet plans
            window.location.reload();
          }}
        />
      </div>
    </div>
  );
}
