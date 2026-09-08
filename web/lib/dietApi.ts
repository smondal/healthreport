const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error('NEXT_PUBLIC_API_URL environment variable is not set. Please check .env.local');
}

export async function getDietPlans(token: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/diet-plans`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch diet plans');
  return response.json();
}

export async function getDietPlan(token: string, id: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/diet-plans/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch diet plan');
  return response.json();
}

export async function createDietPlan(token: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/api/v1/diet-plans`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Failed to create diet plan');
  return response.json();
}

export async function getWeeklyPlan(token: string, dietPlanId: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/diet-plans/${dietPlanId}/weekly-plan`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch weekly plan');
  return response.json();
}

export async function getNutritionProgress(token: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/nutrition-logs/progress`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch nutrition progress');
  return response.json();
}

export async function getNutritionLogs(token: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/nutrition-logs`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch nutrition logs');
  return response.json();
}

export async function logMeal(token: string, mealId: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/nutrition-logs`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ meal_id: mealId })
  });
  if (!response.ok) throw new Error('Failed to log meal');
  return response.json();
}

export async function deleteMealLog(token: string, logId: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/nutrition-logs/${logId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to delete meal log');
  return response.json();
}

export async function searchFoods(token: string, query?: string) {
  const url = query
    ? `${API_BASE_URL}/api/v1/foods/search?q=${encodeURIComponent(query)}`
    : `${API_BASE_URL}/api/v1/foods`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to search foods');
  return response.json();
}

export async function getFood(token: string, id: number) {
  const response = await fetch(`${API_BASE_URL}/api/v1/foods/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch food');
  return response.json();
}
