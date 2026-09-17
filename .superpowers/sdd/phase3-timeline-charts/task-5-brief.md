# Task 5: Create Health Timeline Page

**Context:** You're building the main page for health trend visualization. This page integrates TrendChart (Task 2), TimeRangeSelector (Task 3), and the trends API client (Task 4) into a full-featured dashboard where users can explore their health trends.

**Location in project:** Frontend of RxAnalyze - Next.js 16 running on port 3001

---

## What to Build

### Create: `web/app/health-timeline/page.tsx`

Full-page component for health timeline visualization.

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import TrendChart from '@/app/components/TrendChart';
import TimeRangeSelector from '@/app/components/TimeRangeSelector';
import { getAvailableTests, getTrendData, TrendResponse, AvailableTest } from '@/lib/trendApi';

export default function HealthTimelinePage() {
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const [availableTests, setAvailableTests] = useState<AvailableTest[]>([]);
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  const [trendData, setTrendData] = useState<TrendResponse | null>(null);
  const [startDate, setStartDate] = useState<Date>(new Date(Date.now() - 365 * 24 * 60 * 60 * 1000));
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (!token) return;

    const loadTests = async () => {
      try {
        setLoading(true);
        const tests = await getAvailableTests();
        setAvailableTests(tests);

        if (tests.length > 0) {
          setSelectedTest(tests[0].test_name);
        }
      } catch (err) {
        console.error('Failed to load tests:', err);
        setError('Failed to load available tests');
      } finally {
        setLoading(false);
      }
    };

    loadTests();
  }, [token]);

  useEffect(() => {
    if (!selectedTest || !token) return;

    const loadTrendData = async () => {
      try {
        setLoading(true);
        const data = await getTrendData(selectedTest, startDate, endDate);
        setTrendData(data);
        setError(null);
      } catch (err) {
        console.error('Failed to load trend data:', err);
        setError(`Failed to load data for ${selectedTest}`);
        setTrendData(null);
      } finally {
        setLoading(false);
      }
    };

    loadTrendData();
  }, [selectedTest, startDate, endDate, token]);

  const handleRangeChange = (newStart: Date, newEnd: Date) => {
    setStartDate(newStart);
    setEndDate(newEnd);
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <nav className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            HealthReport
          </Link>
          <Link
            href="/dashboard"
            className="text-slate-600 hover:text-blue-600 font-medium transition"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link
          href="/dashboard"
          className="text-blue-600 hover:text-blue-700 font-medium mb-8 inline-flex items-center gap-2 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Page header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Health Timeline</h1>
          </div>
          <p className="text-gray-600">Track how your health metrics change over time</p>
        </div>

        {/* Medical disclaimer */}
        <div className="mb-8 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-lg flex gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-900 font-medium">Medical Disclaimer</p>
            <p className="text-amber-800 text-sm mt-1">
              These trends are for informational purposes only. Always consult your healthcare provider for medical advice.
            </p>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Time range selector */}
        <TimeRangeSelector onRangeChange={handleRangeChange} />

        {/* Test selector */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Select Test</h3>
          
          {availableTests.length === 0 ? (
            <p className="text-gray-600">
              No lab data available. Upload a medical report to get started.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {availableTests.map((test) => (
                <button
                  key={test.test_name}
                  onClick={() => setSelectedTest(test.test_name)}
                  className={`px-4 py-3 rounded-lg font-medium transition ${
                    selectedTest === test.test_name
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <p className="font-bold">{test.test_name}</p>
                  <p className="text-xs opacity-75 mt-1">{test.count} measurements</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
            <p className="mt-4 text-slate-600 font-medium">Loading trend data...</p>
          </div>
        )}

        {/* Chart */}
        {!loading && trendData && (
          <div>
            <TrendChart
              testName={trendData.test_name}
              unit={trendData.data[0]?.unit || ''}
              data={trendData.data}
              referenceMin={trendData.data[0]?.reference_min}
              referenceMax={trendData.data[0]?.reference_max}
            />

            {/* Insights */}
            <div className="mt-8 bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Trend Insights</h3>
              <div className="space-y-3">
                {trendData.data.length > 0 && (
                  <>
                    <p className="text-gray-700">
                      <span className="font-semibold">Latest value:</span> {trendData.data[trendData.data.length - 1].value} {trendData.data[0]?.unit}
                    </p>
                    <p className="text-gray-700">
                      <span className="font-semibold">Readings:</span> {trendData.data.length} total
                    </p>
                    <p className="text-gray-700">
                      <span className="font-semibold">Time span:</span> {Math.ceil((new Date(trendData.data[trendData.data.length - 1].date).getTime() - new Date(trendData.data[0].date).getTime()) / (1000 * 60 * 60 * 24))} days
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

### Modify: `web/app/layout.tsx`

Add navigation link to health-timeline page. Find the navigation section in the main layout and add:

```typescript
<Link href="/health-timeline" className="text-slate-600 hover:text-emerald-600 font-medium transition">
  Health Timeline
</Link>
```

---

## Testing

After implementing:

```bash
# Build without errors
cd web && npm run build

# Expected: No build errors
```

Then manually test in browser:
1. Navigate to http://localhost:3001/health-timeline
2. Page should load with header, disclaimer, time range selector
3. Available tests list should appear with test buttons
4. Clicking a test button loads trend data
5. Chart should render with trend line, reference ranges, tooltips
6. Time range buttons (3m, 6m, 1y, all) should filter chart data
7. Back to Dashboard link works

---

## Requirements (from plan's Global Constraints)

- TypeScript with auth protection (redirect to /login if not authenticated)
- Uses useAuth hook (existing in codebase at @/lib/auth)
- Imports TrendChart from Task 2
- Imports TimeRangeSelector from Task 3
- Imports getTrendData, getAvailableTests from Task 4
- Medical disclaimer required (per spec)
- Responsive design (mobile, tablet, desktop)
- Error handling for failed API calls
- Loading states

---

## Acceptance Criteria

- ✓ Page created at /health-timeline
- ✓ Auth protection (redirects if not authenticated)
- ✓ Medical disclaimer displayed
- ✓ TimeRangeSelector renders and works
- ✓ Available tests loaded and displayed as buttons
- ✓ Test selection works (button highlight, loads data)
- ✓ TrendChart renders when data loaded
- ✓ Trend insights section shows latest value, count, timespan
- ✓ Error handling for API failures
- ✓ Loading spinner shown while fetching
- ✓ Navigation link added to layout.tsx
- ✓ Responsive on mobile/tablet/desktop
- ✓ Page builds without errors
