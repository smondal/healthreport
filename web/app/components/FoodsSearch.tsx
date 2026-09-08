'use client';

import React, { useEffect, useState } from 'react';
import { Search, Flame, Apple, Pill } from 'lucide-react';

interface Food {
  id: number;
  name: string;
  food_group: string;
  category: string;
  calories_per_100g: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  glycemic_index: number | null;
  tags: string[];
}

interface Props {
  token: string;
}

export default function FoodsSearch({ token }: Props) {
  const [foods, setFoods] = useState<Food[]>([]);
  const [filteredFoods, setFilteredFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const categories = ['vegetable', 'fruit', 'protein', 'grain', 'dairy', 'oil', 'spice'];

  useEffect(() => {
    if (!token) return;

    const fetchFoods = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
  if (!API_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
        const response = await fetch(`${API_URL}/api/v1/foods`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch foods');
        const data = await response.json();
        setFoods(data.foods || []);
      } catch (err) {
        console.error('Failed to load foods:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, [token]);

  useEffect(() => {
    let results = foods;

    if (searchQuery) {
      results = results.filter((f) =>
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (selectedGroup !== 'all') {
      results = results.filter((f) => f.food_group === selectedGroup);
    }

    setFilteredFoods(results);
  }, [searchQuery, selectedGroup, foods]);

  const getGroupColor = (group: string) => {
    const colors: Record<string, string> = {
      vegetable: 'bg-green-100 text-green-800',
      fruit: 'bg-pink-100 text-pink-800',
      protein: 'bg-red-100 text-red-800',
      grain: 'bg-yellow-100 text-yellow-800',
      dairy: 'bg-blue-100 text-blue-800',
      oil: 'bg-amber-100 text-amber-800',
      spice: 'bg-purple-100 text-purple-800'
    };
    return colors[group] || 'bg-gray-100 text-gray-800';
  };

  if (loading) return <div className="text-center py-8">Loading foods database...</div>;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search foods by name or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedGroup('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              selectedGroup === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Foods
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedGroup(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition capitalize ${
                selectedGroup === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Found {filteredFoods.length} foods{searchQuery ? ` matching "${searchQuery}"` : ''}
        </p>

        {filteredFoods.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600">No foods found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFoods.map((food) => (
              <div key={food.id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className={`inline-block px-2 py-1 rounded-full text-xs font-semibold mb-2 ${getGroupColor(food.food_group)}`}>
                      {food.food_group}
                    </p>
                    <h4 className="text-lg font-bold text-gray-900">{food.name}</h4>
                    <p className="text-sm text-gray-600">{food.category}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-4 pb-4 border-b border-gray-200">
                  <div className="text-center">
                    <Flame className="h-4 w-4 text-red-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{food.calories_per_100g}</p>
                    <p className="text-xs text-gray-600">cal/100g</p>
                  </div>
                  <div className="text-center">
                    <Pill className="h-4 w-4 text-red-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{Math.round(food.protein_g)}g</p>
                    <p className="text-xs text-gray-600">protein</p>
                  </div>
                  <div className="text-center">
                    <Apple className="h-4 w-4 text-yellow-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{Math.round(food.carbs_g)}g</p>
                    <p className="text-xs text-gray-600">carbs</p>
                  </div>
                  <div className="text-center">
                    <span className="text-lg mb-1 block">🥑</span>
                    <p className="text-sm font-bold text-gray-900">{Math.round(food.fat_g)}g</p>
                    <p className="text-xs text-gray-600">fat</p>
                  </div>
                </div>

                {food.fiber_g && (
                  <div className="mb-3 pb-3 border-b border-gray-200">
                    <p className="text-xs text-gray-600">
                      <strong>Fiber:</strong> {food.fiber_g}g | <strong>GI:</strong> {food.glycemic_index || 'N/A'}
                    </p>
                  </div>
                )}

                {food.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {food.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
