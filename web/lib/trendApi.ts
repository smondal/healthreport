const API_BASE = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE) {
  throw new Error('NEXT_PUBLIC_API_URL environment variable is not set. Please check .env.local');
}

export interface TrendDataPoint {
  date: string;
  value: number;
  unit: string;
  reference_min?: number;
  reference_max?: number;
  report_id: string;
  status: 'normal' | 'low' | 'high';
}

export interface TrendResponse {
  test_name: string;
  data: TrendDataPoint[];
}

export interface AvailableTest {
  test_name: string;
  count: number;
  latest_date: string;
}

export async function getTrendData(
  testName: string,
  startDate: Date,
  endDate: Date,
  token: string
): Promise<TrendResponse> {
  if (!token) {
    throw new Error('Not authenticated');
  }

  const params = new URLSearchParams({
    start_date: startDate.toISOString().split('T')[0],
    end_date: endDate.toISOString().split('T')[0],
  });

  const response = await fetch(
    `${API_BASE}/api/v1/trends/${encodeURIComponent(testName)}?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch trends: ${response.statusText}`);
  }

  return response.json();
}

export async function getAvailableTests(token: string): Promise<AvailableTest[]> {
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE}/api/v1/trends/available-tests`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch available tests: ${response.statusText}`);
  }

  return response.json();
}

export interface HealthInsights {
  overall_health_status: 'stable' | 'improving' | 'concerning' | 'needs_attention';
  trending_metrics: any[];
  risk_alerts: any[];
  recommendations: any[];
  improvements: any[];
  concerning_trends: any[];
}

export async function getHealthInsights(token: string, testName?: string): Promise<HealthInsights> {
  if (!token) {
    throw new Error('Not authenticated');
  }

  const url = testName
    ? `${API_BASE}/api/v1/trends/insights?test_name=${encodeURIComponent(testName)}`
    : `${API_BASE}/api/v1/trends/insights`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch health insights: ${response.statusText}`);
  }

  return response.json();
}
