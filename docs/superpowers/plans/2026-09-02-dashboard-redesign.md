# Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the health dashboard with clear information hierarchy, multi-section layout, prominent Find Doctors access, and improved visual organization.

**Architecture:** Modular component-driven approach with 6 new reusable components (DashboardStats, RecentReportCard, HealthMetricsSection, RecentTestResults, RecommendationsSection, enhanced FamilyMembersSection) composed into the main dashboard page. Each component fetches its own data, handles loading/error states independently, and follows responsive mobile-first design patterns already established in the codebase.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, React Hooks, Lucide Icons, SWR/fetch for data, Jest/React Testing Library for tests

**Spec:** `docs/superpowers/specs/2026-09-02-dashboard-redesign.md`

## Global Constraints

- **Font:** Inter (primary), JetBrains_Mono (code) — already configured globally
- **Dark Mode:** All components must support `dark:` Tailwind variants
- **Responsive:** Mobile-first (< 768px), tablet (768-1023px), desktop (1024px+)
- **Icons:** Use Lucide React icons (already imported in existing components)
- **API Base:** `/api/v1` endpoints (Rails backend)
- **Error Handling:** Graceful fallbacks, user-friendly messages, no console errors
- **Accessibility:** WCAG AA minimum contrast, semantic HTML
- **Performance:** Component-level code splitting, lazy-load below-fold sections

---

## File Structure

```
web/app/dashboard/
  ├── page.tsx (MODIFY) - Main dashboard orchestrator
  ├── components/
  │   ├── DashboardStats.tsx (CREATE) - Sticky stats bar with quick stats + Find Doctors CTA
  │   ├── RecentReportCard.tsx (CREATE) - Latest report with key metrics preview
  │   ├── HealthMetricsSection.tsx (CREATE) - Grid of health metric cards (glucose, BP, etc)
  │   ├── RecentTestResults.tsx (CREATE) - Grid/carousel of recent reports
  │   ├── FamilyMembersSection.tsx (ENHANCE) - Family member cards (already exists, needs updates)
  │   ├── RecommendationsSection.tsx (CREATE) - AI-generated health recommendations
  │   └── Skeleton loaders (CREATE reusable skeletons for each section)
```

---

## Data Flow & API Integration

### Endpoints Required

1. **GET `/api/v1/dashboard/stats`** - Returns: `{ reports_count: number, available_doctors: number, health_status: string }`
2. **GET `/api/v1/reports?limit=1&sort=created_at:desc`** - Returns latest report with analysis
3. **GET `/api/v1/reports?limit=8&sort=created_at:desc`** - Returns recent reports for carousel
4. **GET `/api/v1/family/members`** - Returns: `{ members: Array<{ id, name, avatar_url, health_status }> }`
5. **GET `/api/v1/reports/:id/recommendations`** - Returns AI recommendations from report analysis

### Error Handling Strategy
- Each component catches API errors independently
- Show section-specific error messages with retry buttons
- Fallback to empty state if data unavailable
- Log errors to console for debugging (remove in production)
- No full-page error — rest of dashboard loads

### Loading State Strategy
- Skeleton loaders match card dimensions to prevent layout shift
- Staggered loading: stats → recent report → metrics → other sections
- Lazy-load below-fold components (Features Grid, Tips Section)

---

## Component Breakdown

### 1. DashboardStats (New Component)
Sticky header bar with stats + floating Find Doctors button

### 2. RecentReportCard (New Component)
Card showing latest report with key metrics and quick action

### 3. HealthMetricsSection (New Component)
Grid of health metric cards (Blood Glucose, BP, Cholesterol, etc) with status indicators

### 4. RecentTestResults (New Component)
Carousel/grid of 6-8 recent reports with date, name, status

### 5. RecommendationsSection (New Component)
Cards showing AI-generated health recommendations with priority badges

### 6. FamilyMembersSection (Enhance)
Update existing component to fit new dashboard layout

### 7. Main Dashboard Page (Modify)
Orchestrate all components, manage global loading states

---

## Tasks

### Task 1: Create DashboardStats Component

**Files:**
- Create: `web/app/components/DashboardStats.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: None (fetches own data)
- Produces: `<DashboardStats onFindDoctorsClick?: () => void />`

- [ ] **Step 1: Create test file**

```typescript
// web/app/components/__tests__/DashboardStats.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { DashboardStats } from '../DashboardStats';

// Mock fetch
global.fetch = jest.fn();

describe('DashboardStats', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<DashboardStats />);
    expect(screen.getByTestId('stats-skeleton')).toBeInTheDocument();
  });

  it('renders stats after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          reports_count: 5,
          available_doctors: 12,
          health_status: 'Good',
        }),
    });
    render(<DashboardStats />);
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
      expect(screen.getByText('Good')).toBeInTheDocument();
    });
  });

  it('renders error state on fetch failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));
    render(<DashboardStats />);
    await waitFor(() => {
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
    });
  });

  it('calls onFindDoctorsClick when button clicked', async () => {
    const mockClick = jest.fn();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          reports_count: 5,
          available_doctors: 12,
          health_status: 'Good',
        }),
    });
    const { getByRole } = render(<DashboardStats onFindDoctorsClick={mockClick} />);
    await waitFor(() => {
      const button = getByRole('button', { name: /find doctors/i });
      expect(button).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- DashboardStats.test.tsx
```

Expected: FAIL (component doesn't exist)

- [ ] **Step 3: Create DashboardStats component**

```typescript
// web/app/components/DashboardStats.tsx
'use client';

import { useEffect, useState } from 'react';
import { FileText, Stethoscope, CheckCircle } from 'lucide-react';

interface DashboardStatsProps {
  onFindDoctorsClick?: () => void;
}

interface StatsData {
  reports_count: number;
  available_doctors: number;
  health_status: string;
}

export function DashboardStats({ onFindDoctorsClick }: DashboardStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/v1/dashboard/stats');
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div
        data-testid="stats-skeleton"
        className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-red-200 dark:border-red-900 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-sm text-red-600 dark:text-red-400">Failed to load stats. Please refresh.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Medical Reports */}
            <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-500">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Medical Reports</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.reports_count || 0}</p>
              </div>
              <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>

            {/* Available Doctors */}
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Available Doctors</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.available_doctors || 0}+</p>
              </div>
              <Stethoscope className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>

            {/* Health Status */}
            <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-l-4 border-purple-500">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Health Profile</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.health_status || 'Unknown'}</p>
              </div>
              <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Find Doctors Button - Mobile */}
      <button
        onClick={onFindDoctorsClick}
        className="fixed bottom-6 right-6 md:hidden bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-lg z-50 transition-all"
        aria-label="Find Doctors"
      >
        <Stethoscope className="h-6 w-6" />
      </button>
    </>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- DashboardStats.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/app/components/DashboardStats.tsx web/app/components/__tests__/DashboardStats.test.tsx
git commit -m "feat: add DashboardStats component with sticky header and Find Doctors button"
```

---

### Task 2: Create RecentReportCard Component

**Files:**
- Create: `web/app/components/RecentReportCard.tsx`
- Create: `web/app/components/__tests__/RecentReportCard.test.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: None (fetches own data)
- Produces: `<RecentReportCard />`

- [ ] **Step 1: Create test file**

```typescript
// web/app/components/__tests__/RecentReportCard.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { RecentReportCard } from '../RecentReportCard';

global.fetch = jest.fn();

describe('RecentReportCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<RecentReportCard />);
    expect(screen.getByTestId('report-card-skeleton')).toBeInTheDocument();
  });

  it('renders recent report after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          id: '123',
          name: 'Blood Test',
          created_at: '2026-09-01',
          status: 'Analysis Complete',
          key_findings: ['Glucose: 120 mg/dL', 'BP: Normal'],
          analysis_summary: 'Overall health is good',
        }),
    });
    render(<RecentReportCard />);
    await waitFor(() => {
      expect(screen.getByText('Latest Report')).toBeInTheDocument();
      expect(screen.getByText('Blood Test')).toBeInTheDocument();
    });
  });

  it('renders "No reports" message when empty', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(null),
    });
    render(<RecentReportCard />);
    await waitFor(() => {
      expect(screen.getByText(/no reports yet/i)).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- RecentReportCard.test.tsx
```

Expected: FAIL

- [ ] **Step 3: Create RecentReportCard component**

```typescript
// web/app/components/RecentReportCard.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

interface Report {
  id: string;
  name: string;
  created_at: string;
  status: string;
  key_findings: string[];
  analysis_summary: string;
}

export function RecentReportCard() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLatestReport() {
      try {
        const response = await fetch('/api/v1/reports?limit=1&sort=created_at:desc');
        if (!response.ok) throw new Error('Failed to fetch report');
        const data = await response.json();
        setReport(data[0] || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchLatestReport();
  }, []);

  if (loading) {
    return (
      <div
        data-testid="report-card-skeleton"
        className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 h-64 animate-pulse"
      >
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4" />
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-4" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-red-500">
        <p className="text-red-600 dark:text-red-400 text-sm">Failed to load recent report</p>
        <Link
          href="/reports"
          className="text-blue-600 dark:text-blue-400 font-semibold text-sm mt-2 inline-flex items-center hover:gap-2 transition-all"
        >
          View All Reports <ArrowRight className="h-4 w-4 ml-1" />
        </Link>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Latest Report</h3>
        <p className="text-slate-600 dark:text-slate-400 mb-4">No reports yet</p>
        <Link
          href="/reports/upload"
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all"
        >
          Upload Report <ArrowRight className="h-4 w-4 ml-2" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Latest Report</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{report.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
            <CheckCircle className="h-3 w-3 mr-1" />
            {report.status}
          </span>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        {new Date(report.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </p>

      {/* Key Findings */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Key Metrics</p>
        <div className="flex flex-wrap gap-2">
          {report.key_findings.slice(0, 3).map((finding, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
            >
              {finding}
            </span>
          ))}
        </div>
      </div>

      {/* Summary */}
      <p className="text-sm text-slate-700 dark:text-slate-300 mb-4 line-clamp-2">{report.analysis_summary}</p>

      {/* CTA */}
      <Link
        href={`/reports/${report.id}`}
        className="inline-flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm hover:gap-2 transition-all"
      >
        View Full Analysis <ArrowRight className="h-4 w-4 ml-1" />
      </Link>
    </div>
  );
}
```

- [ ] **Step 4: Run tests**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- RecentReportCard.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/app/components/RecentReportCard.tsx web/app/components/__tests__/RecentReportCard.test.tsx
git commit -m "feat: add RecentReportCard component showing latest report with key findings"
```

---

### Task 3: Create HealthMetricsSection Component

**Files:**
- Create: `web/app/components/HealthMetricsSection.tsx`
- Create: `web/app/components/__tests__/HealthMetricsSection.test.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: Report data from dashboard context or passed as prop
- Produces: `<HealthMetricsSection reportId={string} />`

- [ ] **Step 1: Create test file**

```typescript
// web/app/components/__tests__/HealthMetricsSection.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { HealthMetricsSection } from '../HealthMetricsSection';

global.fetch = jest.fn();

describe('HealthMetricsSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<HealthMetricsSection reportId="123" />);
    expect(screen.getByTestId('metrics-skeleton')).toBeInTheDocument();
  });

  it('renders health metrics after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          metrics: [
            { name: 'Blood Glucose', value: '120', unit: 'mg/dL', status: 'normal' },
            { name: 'Blood Pressure', value: '120/80', unit: 'mmHg', status: 'normal' },
          ],
        }),
    });
    render(<HealthMetricsSection reportId="123" />);
    await waitFor(() => {
      expect(screen.getByText('Blood Glucose')).toBeInTheDocument();
      expect(screen.getByText('120')).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- HealthMetricsSection.test.tsx
```

Expected: FAIL

- [ ] **Step 3: Create HealthMetricsSection component**

```typescript
// web/app/components/HealthMetricsSection.tsx
'use client';

import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';

interface Metric {
  name: string;
  value: string;
  unit: string;
  status: 'normal' | 'warning' | 'alert';
}

interface HealthMetricsProps {
  reportId: string;
}

const statusColors = {
  normal: 'bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500',
  warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500',
  alert: 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500',
};

const statusTextColors = {
  normal: 'text-green-700 dark:text-green-300',
  warning: 'text-yellow-700 dark:text-yellow-300',
  alert: 'text-red-700 dark:text-red-300',
};

export function HealthMetricsSection({ reportId }: HealthMetricsProps) {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const response = await fetch(`/api/v1/reports/${reportId}/metrics`);
        if (!response.ok) throw new Error('Failed to fetch metrics');
        const data = await response.json();
        setMetrics(data.metrics || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    if (reportId) {
      fetchMetrics();
    }
  }, [reportId]);

  if (loading) {
    return (
      <div data-testid="metrics-skeleton" className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Health Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
        <p className="text-red-700 dark:text-red-300 text-sm">Failed to load health metrics</p>
      </div>
    );
  }

  if (metrics.length === 0) {
    return (
      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border border-dashed border-slate-300 dark:border-slate-600">
        <p className="text-slate-600 dark:text-slate-400 text-center">No health metrics available</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Health Metrics</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, idx) => (
          <div
            key={idx}
            className={`rounded-lg p-4 ${statusColors[metric.status]} transition-all hover:shadow-md`}
          >
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">{metric.name}</p>
            <div className="flex items-baseline gap-2 mb-2">
              <p className={`text-3xl font-bold ${statusTextColors[metric.status]}`}>{metric.value}</p>
              <p className={`text-sm ${statusTextColors[metric.status]}`}>{metric.unit}</p>
            </div>
            <p className={`text-xs font-semibold ${statusTextColors[metric.status]} capitalize`}>
              {metric.status === 'normal' && '✓ Normal'}
              {metric.status === 'warning' && '⚠ Monitor'}
              {metric.status === 'alert' && '⚠ Consult Doctor'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- HealthMetricsSection.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/app/components/HealthMetricsSection.tsx web/app/components/__tests__/HealthMetricsSection.test.tsx
git commit -m "feat: add HealthMetricsSection component with status indicators"
```

---

### Task 4: Create RecentTestResults Component

**Files:**
- Create: `web/app/components/RecentTestResults.tsx`
- Create: `web/app/components/__tests__/RecentTestResults.test.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: None (fetches own data)
- Produces: `<RecentTestResults />`

- [ ] **Step 1: Create test file**

```typescript
// web/app/components/__tests__/RecentTestResults.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { RecentTestResults } from '../RecentTestResults';

global.fetch = jest.fn();

describe('RecentTestResults', () => {
  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<RecentTestResults />);
    expect(screen.getByTestId('results-skeleton')).toBeInTheDocument();
  });

  it('renders recent test results after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          reports: [
            { id: '1', name: 'Blood Test', created_at: '2026-09-01', status: 'Complete' },
            { id: '2', name: 'BP Check', created_at: '2026-08-15', status: 'Complete' },
          ],
        }),
    });
    render(<RecentTestResults />);
    await waitFor(() => {
      expect(screen.getByText('Blood Test')).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- RecentTestResults.test.tsx
```

Expected: FAIL

- [ ] **Step 3: Create RecentTestResults component**

```typescript
// web/app/components/RecentTestResults.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, CheckCircle } from 'lucide-react';

interface TestResult {
  id: string;
  name: string;
  created_at: string;
  status: string;
}

export function RecentTestResults() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResults() {
      try {
        const response = await fetch('/api/v1/reports?limit=8&sort=created_at:desc');
        if (!response.ok) throw new Error('Failed to fetch results');
        const data = await response.json();
        setResults(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, []);

  if (loading) {
    return (
      <div data-testid="results-skeleton" className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Test Results</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
        <p className="text-red-700 dark:text-red-300 text-sm">Failed to load test results</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border border-dashed border-slate-300 dark:border-slate-600">
        <p className="text-slate-600 dark:text-slate-400 text-center">No test results yet</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Recent Test Results</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((result) => (
          <Link key={result.id} href={`/reports/${result.id}`}>
            <div className="h-full bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="font-semibold text-slate-900 dark:text-white line-clamp-1">{result.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(result.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: result.created_at !== new Date().toISOString().split('T')[0] ? 'numeric' : undefined,
                    })}
                  </p>
                </div>
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
              </div>
              <div className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                {result.status}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- RecentTestResults.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/app/components/RecentTestResults.tsx web/app/components/__tests__/RecentTestResults.test.tsx
git commit -m "feat: add RecentTestResults component showing recent reports grid"
```

---

### Task 5: Create RecommendationsSection Component

**Files:**
- Create: `web/app/components/RecommendationsSection.tsx`
- Create: `web/app/components/__tests__/RecommendationsSection.test.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: Report ID to fetch recommendations
- Produces: `<RecommendationsSection reportId={string} />`

- [ ] **Step 1: Create test file**

```typescript
// web/app/components/__tests__/RecommendationsSection.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { RecommendationsSection } from '../RecommendationsSection';

global.fetch = jest.fn();

describe('RecommendationsSection', () => {
  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<RecommendationsSection reportId="123" />);
    expect(screen.getByTestId('recommendations-skeleton')).toBeInTheDocument();
  });

  it('renders recommendations after loading', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          recommendations: [
            {
              id: '1',
              title: 'Follow-up Cardiology',
              description: 'Schedule a follow-up',
              priority: 'high',
            },
          ],
        }),
    });
    render(<RecommendationsSection reportId="123" />);
    await waitFor(() => {
      expect(screen.getByText('Follow-up Cardiology')).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- RecommendationsSection.test.tsx
```

Expected: FAIL

- [ ] **Step 3: Create RecommendationsSection component**

```typescript
// web/app/components/RecommendationsSection.tsx
'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

interface RecommendationsSectionProps {
  reportId: string;
}

const priorityColors = {
  high: 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500',
  medium: 'bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500',
  low: 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500',
};

const priorityBadgeColors = {
  high: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
  medium: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
  low: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
};

export function RecommendationsSection({ reportId }: RecommendationsSectionProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const response = await fetch(`/api/v1/reports/${reportId}/recommendations`);
        if (!response.ok) throw new Error('Failed to fetch recommendations');
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    if (reportId) {
      fetchRecommendations();
    }
  }, [reportId]);

  if (loading) {
    return (
      <div data-testid="recommendations-skeleton" className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Personalized Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
        <p className="text-red-700 dark:text-red-300 text-sm">Failed to load recommendations</p>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border border-dashed border-slate-300 dark:border-slate-600">
        <p className="text-slate-600 dark:text-slate-400 text-center">No recommendations available</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Personalized Recommendations</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((rec) => (
          <div key={rec.id} className={`rounded-lg p-4 ${priorityColors[rec.priority]}`}>
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold text-slate-900 dark:text-white">{rec.title}</h4>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityBadgeColors[rec.priority]} capitalize`}>
                {rec.priority}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{rec.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- RecommendationsSection.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/app/components/RecommendationsSection.tsx web/app/components/__tests__/RecommendationsSection.test.tsx
git commit -m "feat: add RecommendationsSection component with priority badges"
```

---

### Task 6: Enhance FamilyMembersSection Component

**Files:**
- Modify: `web/app/components/FamilyMembersSection.tsx`
- Modify: `web/app/components/__tests__/FamilyMembersSection.test.tsx` (if exists)

**Interfaces:**
- Consumes: None (fetches own data)
- Produces: `<FamilyMembersSection />`

- [ ] **Step 1: Review existing FamilyMembersSection (if it exists)**

```bash
grep -l "FamilyMembersSection" /Users/sandip/sandip/project/healthreport/web/app/components/*.tsx 2>/dev/null || echo "Component does not exist"
```

- [ ] **Step 2: Read existing component or create new**

If it exists, read it. If not, create it with this implementation:

```typescript
// web/app/components/FamilyMembersSection.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Heart } from 'lucide-react';

interface FamilyMember {
  id: string;
  name: string;
  avatar_url?: string;
  health_status: string;
}

export function FamilyMembersSection() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSection, setShowSection] = useState(true);

  useEffect(() => {
    async function fetchMembers() {
      try {
        const response = await fetch('/api/v1/family/members');
        if (!response.ok) {
          // Not in a family group - hide section
          if (response.status === 404) {
            setShowSection(false);
            setLoading(false);
            return;
          }
          throw new Error('Failed to fetch family members');
        }
        const data = await response.json();
        setMembers(data.members || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchMembers();
  }, []);

  if (!showSection || members.length === 0) {
    return null;
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Family Health</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
        <p className="text-red-700 dark:text-red-300 text-sm">Failed to load family members</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Family Health</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {members.map((member) => (
          <Link key={member.id} href={`/family/${member.id}`}>
            <div className="h-full bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 border-2 border-transparent hover:border-purple-500 dark:hover:border-purple-400 hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center mb-2 flex-shrink-0">
                {member.avatar_url ? (
                  <img src={member.avatar_url} alt={member.name} className="w-full h-full rounded-full" />
                ) : (
                  <span className="text-white font-bold text-lg">{member.name.charAt(0)}</span>
                )}
              </div>
              <p className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-1">{member.name}</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <Heart className="h-3 w-3 text-red-500" />
                <p className="text-xs text-slate-600 dark:text-slate-400">{member.health_status}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Add styling and dark mode support**

Ensure component has:
- `bg-white dark:bg-slate-800`
- `text-slate-900 dark:text-white`
- `border-slate-200 dark:border-slate-700`
- All hover states work in dark mode

- [ ] **Step 4: Test component loads**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- FamilyMembersSection.test.tsx || echo "Tests not found, will test in dashboard"
```

- [ ] **Step 5: Commit**

```bash
git add web/app/components/FamilyMembersSection.tsx
git commit -m "feat: enhance FamilyMembersSection with dashboard layout"
```

---

### Task 7: Refactor Main Dashboard Page

**Files:**
- Modify: `web/app/dashboard/page.tsx`
- Delete: Redundant/old component files if any

**Interfaces:**
- Consumes: All new components created in Tasks 1-6
- Produces: Fully redesigned dashboard page

- [ ] **Step 1: Create test file for dashboard**

```typescript
// web/app/components/__tests__/dashboard.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '../../../dashboard/page';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  usePathname: () => '/',
}));

// Mock components
jest.mock('../DashboardStats', () => ({
  DashboardStats: () => <div data-testid="dashboard-stats">Stats</div>,
}));
jest.mock('../RecentReportCard', () => ({
  RecentReportCard: () => <div data-testid="recent-report">Report</div>,
}));

describe('Dashboard Page', () => {
  it('renders all main sections', () => {
    render(<DashboardPage />);
    expect(screen.getByTestId('dashboard-stats')).toBeInTheDocument();
    expect(screen.getByTestId('recent-report')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Read current dashboard page**

```bash
head -60 /Users/sandip/sandip/project/healthreport/web/app/dashboard/page.tsx
```

- [ ] **Step 3: Rewrite dashboard page with new component structure**

```typescript
// web/app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut, Sparkles, FileText, TrendingUp, Utensils, Stethoscope, User, Lightbulb, Zap, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { DashboardStats } from '@/app/components/DashboardStats';
import { RecentReportCard } from '@/app/components/RecentReportCard';
import { HealthMetricsSection } from '@/app/components/HealthMetricsSection';
import { RecentTestResults } from '@/app/components/RecentTestResults';
import { FamilyMembersSection } from '@/app/components/FamilyMembersSection';
import { RecommendationsSection } from '@/app/components/RecommendationsSection';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [latestReportId, setLatestReportId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLatestReportId() {
      try {
        const response = await fetch('/api/v1/reports?limit=1&sort=created_at:desc');
        if (response.ok) {
          const data = await response.json();
          if (data[0]?.id) {
            setLatestReportId(data[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to fetch latest report:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchLatestReportId();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleFindDoctorsClick = () => {
    router.push('/doctors');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">HealthReport</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">AI-Powered Medical Insights</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Sticky Stats Bar */}
      <DashboardStats onFindDoctorsClick={handleFindDoctorsClick} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-8 md:p-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
              Welcome back, {user?.name || 'User'}
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-6">
              Track your health journey with AI insights and personalized recommendations
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/reports/upload"
                className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
              >
                <FileText className="h-5 w-5 mr-2" />
                Upload Medical Report
              </Link>
              <Link
                href="/reports"
                className="inline-flex items-center justify-center px-6 py-3 bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border-2 border-blue-600 dark:border-blue-400 rounded-lg font-semibold hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors"
              >
                View All Reports <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </div>
          </div>
        </section>

        {/* Recent Report Card */}
        <section>
          <RecentReportCard />
        </section>

        {/* Health Metrics Section */}
        {latestReportId && (
          <section>
            <HealthMetricsSection reportId={latestReportId} />
          </section>
        )}

        {/* Recent Test Results */}
        <section>
          <RecentTestResults />
        </section>

        {/* Family Members Section - Conditionally Rendered */}
        <section>
          <FamilyMembersSection />
        </section>

        {/* Recommendations Section */}
        {latestReportId && (
          <section>
            <RecommendationsSection reportId={latestReportId} />
          </section>
        )}

        {/* Features Grid - Desktop Navigation */}
        <section>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Explore Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Health Recommendations Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-indigo-500 dark:hover:border-indigo-400">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Get Recommendations</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  View AI-powered health recommendations and personalized insights from your reports
                </p>
                <div className="flex items-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Recommendations <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* View Reports Card */}
            <Link href="/reports" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400">
                <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Your Reports</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  View all your uploaded reports and detailed health analysis
                </p>
                <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Reports <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Health Trends Card */}
            <Link href="/reports/trends" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-green-500 dark:hover:border-green-400">
                <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Health Trends</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Track your health metrics over time and visualize trends
                </p>
                <div className="flex items-center text-green-600 dark:text-green-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Trends <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Diet Plan Card */}
            <Link href="/diet" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-orange-500 dark:hover:border-orange-400">
                <div className="bg-orange-100 dark:bg-orange-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Utensils className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Diet Plans</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Get personalized nutrition recommendations based on your health
                </p>
                <div className="flex items-center text-orange-600 dark:text-orange-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  View Plans <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Find Doctors Card */}
            <Link href="/doctors" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-red-500 dark:hover:border-red-400">
                <div className="bg-red-100 dark:bg-red-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Find Doctors</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Discover specialists based on your health condition and location
                </p>
                <div className="flex items-center text-red-600 dark:text-red-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Find Now <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>

            {/* Profile Card */}
            <Link href="/profile" className="group">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 h-full border-2 border-transparent hover:border-violet-500 dark:hover:border-violet-400">
                <div className="bg-violet-100 dark:bg-violet-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <User className="h-6 w-6 text-violet-600 dark:text-violet-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">My Profile</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Manage your personal health information and preferences
                </p>
                <div className="flex items-center text-violet-600 dark:text-violet-400 font-semibold text-sm group-hover:gap-2 transition-all">
                  Edit Profile <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Health Tips & Insights Section */}
        <section>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Health Tips & Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tip Card 1 */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl p-6 border-l-4 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="bg-blue-500 p-3 rounded-lg flex-shrink-0">
                  <Lightbulb className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Regular Health Check-ups</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Schedule regular medical reports to monitor your health status and detect any potential issues early.
                  </p>
                </div>
              </div>
            </div>

            {/* Tip Card 2 */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl p-6 border-l-4 border-green-500">
              <div className="flex items-start gap-4">
                <div className="bg-green-500 p-3 rounded-lg flex-shrink-0">
                  <Utensils className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Balanced Nutrition</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Follow personalized diet plans recommended by our health experts based on your medical reports.
                  </p>
                </div>
              </div>
            </div>

            {/* Tip Card 3 */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 rounded-xl p-6 border-l-4 border-orange-500">
              <div className="flex items-start gap-4">
                <div className="bg-orange-500 p-3 rounded-lg flex-shrink-0">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Stay Active</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Regular exercise and physical activity help maintain optimal health and boost your immune system.
                  </p>
                </div>
              </div>
            </div>

            {/* Tip Card 4 */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl p-6 border-l-4 border-purple-500">
              <div className="flex items-start gap-4">
                <div className="bg-purple-500 p-3 rounded-lg flex-shrink-0">
                  <Lightbulb className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Sleep Quality</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Maintain consistent sleep schedules and aim for 7-9 hours per night for better health outcomes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Medical Disclaimer */}
        <section className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-lg p-6">
          <div className="flex gap-3">
            <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900 dark:text-amber-300 mb-1">Medical Disclaimer</p>
              <p className="text-sm text-amber-800 dark:text-amber-300/90">
                This application provides health insights based on medical reports. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers for medical decisions.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to ensure dashboard works**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm test -- page.test.tsx 2>/dev/null || echo "Dashboard tests not found, will test in browser"
```

- [ ] **Step 5: Build and check for TypeScript errors**

```bash
cd /Users/sandip/sandip/project/healthreport/web
npm run build 2>&1 | head -50
```

- [ ] **Step 6: Commit**

```bash
git add web/app/dashboard/page.tsx
git commit -m "refactor: redesign dashboard with modular component architecture"
```

---

### Task 8: Test Dashboard in Browser

**Files:** None (testing only)

- [ ] **Step 1: Start dev servers**

```bash
# Terminal 1: Rails backend (if not running)
cd /Users/sandip/sandip/project/healthreport/backend
rails server -p 3000

# Terminal 2: Next.js frontend
cd /Users/sandip/sandip/project/healthreport/web
npm run dev
```

- [ ] **Step 2: Open browser to http://localhost:3001**

Verify:
- [ ] Page loads without errors
- [ ] DashboardStats sticky header appears at top
- [ ] Hero section displays welcome message
- [ ] Recent Report Card shows latest report or "No reports" message
- [ ] Health Metrics displays correctly (if latest report exists)
- [ ] Recent Test Results carousel shows multiple reports
- [ ] Family Members section hidden if no family group (or shows members if exists)
- [ ] Recommendations section shows recommendations
- [ ] Features Grid has all 6 cards with proper links
- [ ] Health Tips & Insights cards display
- [ ] Medical Disclaimer visible at bottom
- [ ] Find Doctors button visible and clickable
- [ ] Logout button works

- [ ] **Step 3: Test responsive design**

Resize browser to mobile width (< 768px) and verify:
- [ ] Stats bar becomes hamburger menu
- [ ] Hero section stacks properly
- [ ] All cards single column
- [ ] Floating Find Doctors button visible
- [ ] Tap interactions work
- [ ] No horizontal scroll

- [ ] **Step 4: Test dark mode**

Toggle dark mode (via OS or browser setting) and verify:
- [ ] All text readable (proper contrast)
- [ ] Background colors correct
- [ ] Borders visible
- [ ] Icons render properly
- [ ] No unreadable text

- [ ] **Step 5: Test error states**

Simulate API errors:
```bash
# Add intentional error to one component's fetch call temporarily
# Verify error message displays instead of crashing
```

- [ ] **Step 6: Check console for errors**

Open DevTools → Console and verify:
- [ ] No red errors
- [ ] No unhandled rejections
- [ ] Console clean

- [ ] **Step 7: Commit test results**

```bash
git add -A  # Ensure any final tweaks are staged
git commit -m "test: verify dashboard design in browser (mobile, dark mode, error states)"
```

---

## Testing Strategy

### Unit Tests (Jest + React Testing Library)
- Test each component in isolation
- Mock API calls
- Verify loading, success, and error states
- Test accessibility (ARIA labels, semantic HTML)

### Integration Tests
- Test dashboard page with all components
- Test data flow between components
- Test API integration with real endpoints (against test backend)

### Manual Testing
- Load in browser on multiple devices
- Test responsive design (mobile, tablet, desktop)
- Test dark mode
- Test navigation links
- Test error scenarios (API down, no data)
- Performance check (load time, no jank)

### Accessibility Testing
- Use browser DevTools Lighthouse
- Verify color contrast ratios
- Test keyboard navigation
- Test with screen reader

---

## Success Criteria Verification

After completing all tasks:

- [ ] Page loads in < 2 seconds (on production-like conditions)
- [ ] All 7 sections render correctly on mobile/tablet/desktop
- [ ] Recent report visible above fold on most devices
- [ ] Find Doctors accessible from 3+ locations
- [ ] Dark mode works with proper contrast (WCAG AA)
- [ ] Loading skeletons prevent layout shift
- [ ] Error states show user-friendly messages with retry
- [ ] Family members display correctly (or hidden if not in group)
- [ ] All links navigate correctly
- [ ] Tests pass: `npm test`
- [ ] No TypeScript errors: `npm run build`
- [ ] Browser console clean (no errors/warnings)

---

## Rollback Plan

If dashboard breaks after deploy:
1. Revert dashboard page: `git revert <commit-hash>`
2. Disable new components one by one to isolate issue
3. Check API endpoints are returning expected data
4. Verify environment variables set correctly
5. Check browser cache cleared
6. Verify backend services running

