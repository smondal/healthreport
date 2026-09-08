# Task 3: Create HealthMetricsSection Component

**Context:** Displays health metrics from the latest report as a grid of status-colored cards. Takes a reportId prop to fetch metrics data.

**Files:**
- Create: `web/app/components/HealthMetricsSection.tsx`
- Create: `web/app/components/__tests__/HealthMetricsSection.test.tsx`

**Interfaces:**
- Consumes: `reportId: string` (prop)
- Produces: `<HealthMetricsSection reportId={string} />`

## Component Spec

**State:**
- `metrics`: Array<{ name, value, unit, status: 'normal'|'warning'|'alert' }>
- `loading`, `error`

**Data Fetching:**
- Fetch from `/api/v1/reports/{reportId}/metrics`
- Only fetch if reportId is truthy

**Skeleton:** data-testid="metrics-skeleton", animate-pulse cards

**Card Styling by Status:**
```
normal:  bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500
warning: bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500
alert:   bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500
```

**Grid:** `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`

**Card Elements:**
- Metric name: small, muted text
- Value: large bold text (color matches status)
- Unit: smaller text (color matches status)
- Status indicator: "✓ Normal" / "⚠ Monitor" / "⚠ Consult Doctor" (status-colored text)

**Text Colors:**
```
normal:  text-green-700 dark:text-green-300
warning: text-yellow-700 dark:text-yellow-300
alert:   text-red-700 dark:text-red-300
```

**Empty State:** "No health metrics available" (centered, muted)

**Tests:** 3 tests (loading, success, empty)

## Implementation Notes
- Use 'use client' directive
- Conditional rendering based on props
- Handle API errors gracefully
- Support dark mode fully
- Use Lucide icons if needed
- Responsive mobile-first layout

## Commit
`feat: add HealthMetricsSection component with status-colored metric cards`
