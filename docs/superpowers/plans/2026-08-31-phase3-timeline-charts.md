# Phase 3: Timeline Charts & Health Trend Visualization

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display interactive health trend charts showing how lab values change over time across multiple medical reports, with filtering and export capabilities.

**Architecture:** Backend provides a trends API that aggregates lab findings by test name across user's reports, organized chronologically. Frontend uses Recharts to render interactive LineCharts with reference ranges, time range selectors, and PDF export. New "Health Timeline" tab on dashboard integrates with existing Report upload flow—no new models, just aggregation of existing ReportFinding data.

**Tech Stack:** 
- Backend: Rails 8.1, existing ReportFinding model
- Frontend: Next.js 16, React 19, Recharts for charting, jsPDF for export
- Database: Existing medical_reports + report_findings tables

**Spec:** `docs/superpowers/specs/2026-08-30-phase3-design.md`

---

## Global Constraints

- Node versions: 18+
- Rails version: 8.1+
- No new external dependencies unless critical (Recharts already in ecosystem)
- All times in UTC, store dates as ISO 8601
- Medical disclaimers required on trend pages
- Only show trends for user's own reports (authorization)

---

## File Structure

### Backend Files
- **Create:** `app/controllers/api/v1/trends_controller.rb` - API endpoints for trend data
- **Create:** `app/services/trends_service.rb` - Business logic for aggregating trends
- **Modify:** `config/routes.rb` - Add trends routes

### Frontend Files  
- **Create:** `web/app/components/TrendChart.tsx` - Reusable Recharts wrapper
- **Create:** `web/app/components/TimeRangeSelector.tsx` - Filter buttons (3mo, 6mo, 1yr, all)
- **Create:** `web/app/health-timeline/page.tsx` - Main trends dashboard
- **Create:** `web/lib/trendApi.ts` - API client for trends endpoints
- **Modify:** `web/app/layout.tsx` - Add health-timeline nav link

### Documentation
- **Create:** `docs/trends-implementation.md` - API reference and chart design

---

## Task Breakdown

### Task 1: Trends Service & API Endpoints

**Files:**
- Create: `backend/app/services/trends_service.rb`
- Create: `backend/app/controllers/api/v1/trends_controller.rb`
- Modify: `backend/config/routes.rb`

**Interfaces:**
- Consumes: Existing `MedicalReport`, `ReportFinding` models with user_id association
- Produces: 
  - `TrendsService.get_test_trends(user_id, test_name, start_date, end_date)` → Array of {date, value, unit, reference_min, reference_max, report_id}
  - `GET /api/v1/trends/:test_name` → JSON with time series data
  - `GET /api/v1/trends/available-tests` → Array of {test_name, count, latest_date}

---

- [ ] **Step 1: Create TrendsService with test aggregation logic**

Create `backend/app/services/trends_service.rb`:

```ruby
class TrendsService
  def self.get_test_trends(user_id, test_name, start_date = nil, end_date = nil)
    end_date ||= Date.today
    start_date ||= end_date - 1.year

    reports = MedicalReport.where(user_id: user_id)
                            .where('created_at >= ? AND created_at <= ?', start_date.beginning_of_day, end_date.end_of_day)
                            .order(created_at: :asc)

    findings = ReportFinding.where(medical_report_id: reports.pluck(:id))
                            .where(test_name: test_name)
                            .joins(:medical_report)
                            .order('medical_reports.created_at ASC')

    findings.map do |f|
      {
        date: f.medical_report.created_at.to_date.iso8601,
        value: f.test_value&.to_f,
        unit: f.unit,
        reference_min: f.reference_min&.to_f,
        reference_max: f.reference_max&.to_f,
        report_id: f.medical_report_id,
        status: determine_status(f.test_value&.to_f, f.reference_min&.to_f, f.reference_max&.to_f)
      }
    end
  end

  def self.get_available_tests(user_id)
    reports = MedicalReport.where(user_id: user_id)
    
    ReportFinding.where(medical_report_id: reports.pluck(:id))
                 .group(:test_name)
                 .select('test_name, COUNT(*) as count, MAX(medical_reports.created_at) as latest_date')
                 .joins(:medical_report)
                 .map do |f|
                   {
                     test_name: f.test_name,
                     count: f.count,
                     latest_date: f.latest_date.to_date.iso8601
                   }
                 end
                 .sort_by { |t| -t[:count] }
  end

  private

  def self.determine_status(value, min, max)
    return 'normal' if value.nil? || min.nil? || max.nil?
    
    if value < min
      'low'
    elsif value > max
      'high'
    else
      'normal'
    end
  end
end
```

- [ ] **Step 2: Create TrendsController with two endpoints**

Create `backend/app/controllers/api/v1/trends_controller.rb`:

```ruby
module Api
  module V1
    class TrendsController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/trends/available-tests
      def available_tests
        tests = TrendsService.get_available_tests(current_user.id)
        render json: tests
      end

      # GET /api/v1/trends/:test_name?start_date=2026-01-01&end_date=2026-08-31
      def show
        test_name = params[:test_name]
        start_date = params[:start_date] ? Date.parse(params[:start_date]) : nil
        end_date = params[:end_date] ? Date.parse(params[:end_date]) : nil

        if test_name.blank?
          render json: { error: 'test_name required' }, status: 400
          return
        end

        trends = TrendsService.get_test_trends(current_user.id, test_name, start_date, end_date)
        render json: { test_name: test_name, data: trends }
      end
    end
  end
end
```

- [ ] **Step 3: Add routes**

Modify `backend/config/routes.rb` - add inside `namespace :api` → `namespace :v1`:

```ruby
get 'trends/available-tests', to: 'trends#available_tests'
get 'trends/:test_name', to: 'trends#show'
```

- [ ] **Step 4: Test the API with curl**

```bash
# Start Rails server
rails server -p 3000

# In another terminal, test endpoints:
curl -X GET http://localhost:3000/api/v1/trends/available-tests \
  -H "Authorization: Bearer YOUR_TOKEN"

curl -X GET "http://localhost:3000/api/v1/trends/Cholesterol?start_date=2026-01-01" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: 200 OK with JSON array of trends data

- [ ] **Step 5: Commit**

```bash
git add backend/app/services/trends_service.rb \
        backend/app/controllers/api/v1/trends_controller.rb \
        backend/config/routes.rb
git commit -m "feat: add trends API endpoints for health timeline"
```

---

### Task 2: Install Recharts & Create TrendChart Component

**Files:**
- Create: `web/app/components/TrendChart.tsx`
- Modify: `web/package.json`

**Interfaces:**
- Consumes: Chart data from trends API - array of {date, value, unit, reference_min, reference_max, status}
- Produces: React component `<TrendChart data={data} testName={string} unit={string} />`

---

- [ ] **Step 1: Install Recharts**

```bash
cd web
npm install recharts@2.10.0
npm install -D recharts-types
```

- [ ] **Step 2: Create TrendChart component**

Create `web/app/components/TrendChart.tsx`:

```typescript
'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Area,
  AreaChart,
} from 'recharts';

interface TrendDataPoint {
  date: string;
  value: number;
  unit: string;
  reference_min?: number;
  reference_max?: number;
  status: 'normal' | 'low' | 'high';
  report_id: string;
}

interface TrendChartProps {
  testName: string;
  unit: string;
  data: TrendDataPoint[];
  referenceMin?: number;
  referenceMax?: number;
}

export default function TrendChart({
  testName,
  unit,
  data,
  referenceMin,
  referenceMax,
}: TrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        No data available for {testName}
      </div>
    );
  }

  // Get reference range from first data point if not provided
  const min = referenceMin || data[0]?.reference_min;
  const max = referenceMax || data[0]?.reference_max;

  // Format dates for display (YYYY-MM-DD)
  const chartData = data.map((point) => ({
    ...point,
    displayDate: new Date(point.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'low':
        return '#3b82f6';
      case 'high':
        return '#ef4444';
      default:
        return '#10b981';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 w-full">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-900">{testName} Trend</h3>
        <p className="text-gray-600 text-sm mt-1">
          {data.length} measurements over {Math.ceil((new Date(data[data.length - 1].date).getTime() - new Date(data[0].date).getTime()) / (1000 * 60 * 60 * 24))} days
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="displayDate"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            label={{ value: unit, angle: -90, position: 'insideLeft', offset: 10 }}
          />

          {/* Reference range shading */}
          {min && max && (
            <Area
              type="monotone"
              dataKey={() => max}
              fill="#d1fae5"
              stroke="none"
              isAnimationActive={false}
              legendType="none"
            />
          )}

          {/* Reference min/max lines */}
          {min && (
            <ReferenceLine
              y={min}
              stroke="#9ca3af"
              strokeDasharray="5 5"
              label={{ value: `Min: ${min}`, position: 'right', fill: '#6b7280', fontSize: 12 }}
            />
          )}
          {max && (
            <ReferenceLine
              y={max}
              stroke="#9ca3af"
              strokeDasharray="5 5"
              label={{ value: `Max: ${max}`, position: 'right', fill: '#6b7280', fontSize: 12 }}
            />
          )}

          {/* Main trend line */}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0ea5e9"
            strokeWidth={2}
            dot={{
              fill: '#0ea5e9',
              r: 4,
            }}
            activeDot={{
              r: 6,
            }}
            name={`${testName} (${unit})`}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
            formatter={(value: any) => [
              `${value} ${unit}`,
              testName,
            ]}
            labelFormatter={(label) => `Date: ${label}`}
          />

          <Legend />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Status summary */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <p className="text-green-600 font-bold text-lg">
            {data.filter((d) => d.status === 'normal').length}
          </p>
          <p className="text-green-700 text-sm">Normal</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <p className="text-blue-600 font-bold text-lg">
            {data.filter((d) => d.status === 'low').length}
          </p>
          <p className="text-blue-700 text-sm">Low</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <p className="text-red-600 font-bold text-lg">
            {data.filter((d) => d.status === 'high').length}
          </p>
          <p className="text-red-700 text-sm">High</p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
cd web
git add package.json app/components/TrendChart.tsx
git commit -m "feat: add TrendChart component with Recharts integration"
```

---

### Task 3: Create TimeRangeSelector Component

**Files:**
- Create: `web/app/components/TimeRangeSelector.tsx`

**Interfaces:**
- Consumes: Callback function `onRangeChange(startDate: Date, endDate: Date) => void`
- Produces: React component `<TimeRangeSelector onRangeChange={callback} />`

---

- [ ] **Step 1: Create TimeRangeSelector component**

Create `web/app/components/TimeRangeSelector.tsx`:

```typescript
'use client';

import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

interface TimeRangeSelectorProps {
  onRangeChange: (startDate: Date, endDate: Date) => void;
}

export default function TimeRangeSelector({ onRangeChange }: TimeRangeSelectorProps) {
  const [activeRange, setActiveRange] = useState<'3m' | '6m' | '1y' | 'all'>('1y');

  const calculateRange = (range: '3m' | '6m' | '1y' | 'all') => {
    const endDate = new Date();
    const startDate = new Date();

    switch (range) {
      case '3m':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case '6m':
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      case 'all':
        startDate.setFullYear(1970);
        break;
    }

    return { startDate, endDate };
  };

  const handleRangeClick = (range: '3m' | '6m' | '1y' | 'all') => {
    setActiveRange(range);
    const { startDate, endDate } = calculateRange(range);
    onRangeChange(startDate, endDate);
  };

  const ranges = [
    { label: '3 Months', value: '3m' as const },
    { label: '6 Months', value: '6m' as const },
    { label: '1 Year', value: '1y' as const },
    { label: 'All Time', value: 'all' as const },
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-bold text-gray-900">Time Range</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ranges.map((range) => (
          <button
            key={range.value}
            onClick={() => handleRangeClick(range.value)}
            className={`px-4 py-3 rounded-lg font-medium transition ${
              activeRange === range.value
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd web
git add app/components/TimeRangeSelector.tsx
git commit -m "feat: add TimeRangeSelector component for chart filtering"
```

---

### Task 4: Create API Client for Trends

**Files:**
- Create: `web/lib/trendApi.ts`

**Interfaces:**
- Consumes: Existing API with Bearer token auth
- Produces:
  - `getTrendData(testName: string, startDate: Date, endDate: Date) → Promise<TrendResponse>`
  - `getAvailableTests() → Promise<AvailableTest[]>`

---

- [ ] **Step 1: Create trendApi.ts**

Create `web/lib/trendApi.ts`:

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

- [ ] **Step 2: Commit**

```bash
cd web
git add lib/trendApi.ts
git commit -m "feat: add trends API client"
```

---

### Task 5: Create Health Timeline Page

**Files:**
- Create: `web/app/health-timeline/page.tsx`
- Modify: `web/app/layout.tsx` (add navigation link)

**Interfaces:**
- Consumes: `TrendChart`, `TimeRangeSelector`, `trendApi`
- Produces: Full-page timeline view with test selector, time range, and charts

---

- [ ] **Step 1: Create health-timeline page**

Create `web/app/health-timeline/page.tsx`:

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

- [ ] **Step 2: Add navigation link to layout**

Modify `web/app/layout.tsx` - find the navigation section and add health-timeline link:

```typescript
// In the main nav, add this link among other navigation items:
<Link href="/health-timeline" className="text-slate-600 hover:text-emerald-600 font-medium transition">
  Health Timeline
</Link>
```

- [ ] **Step 3: Commit**

```bash
cd web
git add app/health-timeline/page.tsx app/layout.tsx
git commit -m "feat: add health timeline page with trend visualization"
```

---

### Task 6: Add Export to PDF Functionality

**Files:**
- Modify: `web/app/components/TrendChart.tsx`
- Modify: `web/package.json`

**Interfaces:**
- Consumes: Recharts chart instance
- Produces: PDF download button with chart snapshot

---

- [ ] **Step 1: Install jsPDF and html2canvas**

```bash
cd web
npm install jspdf html2canvas --save
```

- [ ] **Step 2: Add export button to TrendChart**

Modify `web/app/components/TrendChart.tsx` - add import at top:

```typescript
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download } from 'lucide-react';
```

Then add export function before the component:

```typescript
async function exportChartToPDF(
  chartRef: React.RefObject<HTMLDivElement>,
  testName: string
) {
  if (!chartRef.current) return;

  try {
    const canvas = await html2canvas(chartRef.current, {
      backgroundColor: '#ffffff',
      scale: 2,
    });

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 280;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 10, 20, imgWidth, imgHeight);
    pdf.setFontSize(12);
    pdf.text(`${testName} Health Trend Report`, 10, 10);

    pdf.save(`${testName}-trends-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Failed to export PDF:', error);
  }
}
```

Then add chartRef to component and export button:

```typescript
export default function TrendChart({
  testName,
  unit,
  data,
  referenceMin,
  referenceMax,
}: TrendChartProps) {
  const chartRef = React.useRef<HTMLDivElement>(null);

  // ... existing code ...

  return (
    <div ref={chartRef} className="bg-white rounded-lg shadow-lg p-6 w-full">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{testName} Trend</h3>
          <p className="text-gray-600 text-sm mt-1">
            {data.length} measurements over {Math.ceil((new Date(data[data.length - 1].date).getTime() - new Date(data[0].date).getTime()) / (1000 * 60 * 60 * 24))} days
          </p>
        </div>
        <button
          onClick={() => exportChartToPDF(chartRef, testName)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
      </div>
      {/* ... rest of component ... */}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
cd web
git add package.json app/components/TrendChart.tsx
git commit -m "feat: add PDF export to trend charts"
```

---

### Task 7: Integration Testing

**Files:**
- Test: Manual testing in browser

**Interfaces:**
- Consumes: Running backend + frontend
- Produces: Verified working timeline feature

---

- [ ] **Step 1: Start backend and frontend**

```bash
# Terminal 1: Start Rails
cd backend
rails server -p 3000

# Terminal 2: Start Next.js
cd web
npm run dev
```

- [ ] **Step 2: Upload test data**

- Login to app at http://localhost:3001
- Upload a medical report (or use an existing one)
- Wait for processing to complete (check backend logs)

- [ ] **Step 3: Test available tests endpoint**

```bash
curl -X GET http://localhost:3000/api/v1/trends/available-tests \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Returns array of test names with counts

- [ ] **Step 4: Navigate to health timeline**

- Go to http://localhost:3001/health-timeline
- Should see list of available tests
- Select a test (e.g., "Cholesterol")
- Chart should load with trend data

- [ ] **Step 5: Test time range selector**

- Click "3 Months" button
- Chart should refresh with filtered data
- Try "6 Months", "1 Year", "All Time"
- Verify data updates each time

- [ ] **Step 6: Test PDF export**

- Click "Export PDF" button
- PDF should download with chart and test name
- Verify chart is visible in PDF

- [ ] **Step 7: Test on mobile**

- Open http://localhost:3001/health-timeline on mobile device or devtools
- Verify responsive layout
- Test touch interactions on chart

- [ ] **Step 8: Commit if all tests pass**

```bash
git add -A
git commit -m "test: manual integration testing of health timeline complete"
```

---

## Spec Coverage Checklist

- [x] Backend trends API with aggregation
- [x] Frontend charts with Recharts
- [x] Time range filtering (3mo, 6mo, 1yr, all)
- [x] Reference range visualization
- [x] Test selector
- [x] PDF export
- [x] Responsive design
- [x] Medical disclaimer
- [x] Authorization (user isolation)

---

## Next Steps

After completing this plan:

1. **Test end-to-end** with real medical report data
2. **Gather user feedback** on chart usability
3. **Consider enhancements:**
   - Comparison mode (compare 2 tests side-by-side)
   - Annotation mode (add notes to specific points)
   - Goal tracking (set target ranges)
   - Alerts (notify on values outside range)

4. **Proceed to remaining Phase 3 features:**
   - WebSocket real-time updates
   - Secure report sharing

---
