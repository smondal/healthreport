# Task 4: Create API Client for Trends

**Context:** You're building a TypeScript API client that the frontend uses to fetch trend data from the backend API created in Task 1. This client abstracts the HTTP layer and provides typed functions for getting available tests and trend data.

**Location in project:** Frontend of RxAnalyze - Next.js 16 running on port 3001

---

## What to Build

### Create: `web/lib/trendApi.ts`

TypeScript API client for trends endpoints. This module is imported by Task 5 (Health Timeline page).

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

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
  endDate: Date
): Promise<TrendResponse> {
  const token = localStorage.getItem('authToken');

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

export async function getAvailableTests(): Promise<AvailableTest[]> {
  const token = localStorage.getItem('authToken');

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
```

---

## Testing

After implementing, verify:

```bash
# Build without errors
cd web && npm run build

# Expected: No build errors, TypeScript types check out
```

Also verify the module can be imported:
```typescript
import { getTrendData, getAvailableTests } from '@/lib/trendApi';
```

The functions should be callable and return the correct types (Promise<TrendResponse> and Promise<AvailableTest[]>).

---

## Requirements (from plan's Global Constraints)

- TypeScript with strict types (interfaces must match Task 1 responses + Task 5 expectations)
- Use localStorage for auth token (consistent with existing app pattern)
- Date formatting: ISO 8601 (YYYY-MM-DD) using `toISOString().split('T')[0]`
- API_BASE should default to localhost:3000 for local dev
- Error handling: throw Error if not authenticated or response fails
- Use encodeURIComponent for test name (URL safety)

---

## Acceptance Criteria

- ✓ trendApi.ts created with exact interfaces and functions
- ✓ getTrendData function signature correct: (testName, startDate, endDate) → Promise<TrendResponse>
- ✓ getAvailableTests function signature correct: () → Promise<AvailableTest[]>
- ✓ Both functions throw Error if not authenticated
- ✓ Both functions throw Error if response not OK
- ✓ Dates formatted as ISO 8601 (YYYY-MM-DD)
- ✓ Authorization header sent with Bearer token
- ✓ API_BASE uses NEXT_PUBLIC_API_URL env var
- ✓ Module builds without TypeScript errors
- ✓ Importable by Task 5
