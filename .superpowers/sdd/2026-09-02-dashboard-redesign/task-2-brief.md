# Task 2: Create RecentReportCard Component

**Context:** This component displays the latest medical report with key metrics preview and analysis summary. It shows on the dashboard immediately after the hero section.

**Files:**
- Create: `web/app/components/RecentReportCard.tsx`
- Create: `web/app/components/__tests__/RecentReportCard.test.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: None (fetches own data)
- Produces: `<RecentReportCard />`

## Test File

Create `web/app/components/__tests__/RecentReportCard.test.tsx`:

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { RecentReportCard } from '../RecentReportCard';

global.fetch = jest.fn();

describe('RecentReportCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders skeleton while loading', () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {})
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

## Component Implementation

Create `web/app/components/RecentReportCard.tsx` as a client component that:

1. **State:**
   - `report`: { id, name, created_at, status, key_findings, analysis_summary }
   - `loading`: boolean
   - `error`: string | null

2. **Data Fetching:**
   - Fetch from `/api/v1/reports?limit=1&sort=created_at:desc`
   - Handle null response (no reports)
   - Show error message if fetch fails

3. **Card Layout:**
   - Background: `bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500`
   - Hover effect: `hover:shadow-lg transition-shadow`

4. **Header Section:**
   - Title: "Latest Report"
   - Report name: `text-sm text-slate-600 dark:text-slate-400`
   - Status badge (green): `bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium`
   - Use CheckCircle icon in badge
   - Date below name: formatted as "Sep 1, 2026" style

5. **Key Findings Section:**
   - Label: "Key Metrics" (text-xs font-semibold)
   - Show first 3 findings as blue badge pills
   - Badge style: `bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium`

6. **Analysis Summary:**
   - Show `analysis_summary` text (text-sm, 2-line clamp)
   - Color: `text-slate-700 dark:text-slate-300`

7. **CTA Button:**
   - "View Full Analysis" link (text-sm, blue, with ArrowRight icon)
   - Links to `/reports/{report.id}`
   - Hover effect: `group-hover:gap-2 transition-all`

8. **Skeleton Loading:**
   - Show card-sized box with pulse animation (data-testid="report-card-skeleton")
   - Height: `h-64`

9. **Error State:**
   - Show card with red border: `border-l-4 border-red-500`
   - Error message: `text-red-600 dark:text-red-400 text-sm`
   - Show link to view all reports

10. **Empty State:**
    - Message: "No reports yet"
    - Button: "Upload Report" links to `/reports/upload`
    - Style with indigo color scheme

11. **Dark Mode:**
    - All text has `dark:` variants
    - All backgrounds use slate/color dark variants
    - Ensure sufficient contrast

## Implementation Notes

- Use Next.js Link component for navigation
- Use Lucide icons: FileText, CheckCircle, ArrowRight
- Date formatting: `new Date(report.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })`
- Status badge should use the status from API response verbatim

## Test Steps

1. Run test (should fail): `cd web && npm test -- RecentReportCard.test.tsx`
2. Implement component
3. Run test (should pass): `cd web && npm test -- RecentReportCard.test.tsx`
4. Commit: `feat: add RecentReportCard component showing latest report with key findings`

## Global Constraints

- **Font:** Inter (already configured globally)
- **Dark Mode:** All components must support `dark:` Tailwind variants
- **Responsive:** Mobile-first (< 768px), tablet (768-1023px), desktop (1024px+)
- **Icons:** Use Lucide React icons
- **API Base:** `/api/v1` endpoints
- **Error Handling:** Graceful fallbacks, user-friendly messages
- **Accessibility:** WCAG AA contrast, semantic HTML (use Link for navigation)
