# Task 1: Create DashboardStats Component

**Context:** This is the first component in a dashboard redesign. It creates a sticky header bar with quick stats (reports count, available doctors, health status) and a floating Find Doctors button for mobile.

**Files:**
- Create: `web/app/components/DashboardStats.tsx`
- Create: `web/app/components/__tests__/DashboardStats.test.tsx`
- Modify: `web/app/dashboard/page.tsx` (add import)

**Interfaces:**
- Consumes: None (fetches own data)
- Produces: `<DashboardStats onFindDoctorsClick?: () => void />`

## Test File

Create `web/app/components/__tests__/DashboardStats.test.tsx` with these tests:

```typescript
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

## Component Implementation

Create `web/app/components/DashboardStats.tsx` as a client component that:

1. **State Management:**
   - `stats`: { reports_count, available_doctors, health_status }
   - `loading`: boolean
   - `error`: string | null

2. **Data Fetching:**
   - Fetch from `/api/v1/dashboard/stats` on mount
   - Handle errors gracefully (show error message)
   - Set loading state during fetch

3. **Rendering:**
   - Show skeleton loader while `loading === true` (data-testid="stats-skeleton")
   - Show error message if fetch fails (text matching /failed to load/i)
   - Display three stat cards in a grid:
     - Medical Reports: show `reports_count` with FileText icon (blue color)
     - Available Doctors: show `available_doctors` with Stethoscope icon (green color)
     - Health Profile: show `health_status` with CheckCircle icon (purple color)
   - Each card has a colored background, icon, and left border:
     - Medical Reports: `bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500`
     - Available Doctors: `bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500`
     - Health Profile: `bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-500`

4. **Sticky Header:**
   - Wrap stats in `sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm`
   - Stats container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4`
   - Grid: `grid grid-cols-1 md:grid-cols-3 gap-4` (mobile: 1 col, tablet+: 3 cols)

5. **Find Doctors Button (Mobile Only):**
   - Floating button (fixed position) visible on mobile only
   - `hidden md:hidden fixed bottom-6 right-6 bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-lg z-50`
   - Icon: Stethoscope
   - onClick: calls `onFindDoctorsClick` if provided
   - aria-label: "Find Doctors"

6. **Dark Mode:**
   - All text: `text-slate-900 dark:text-white`
   - All secondary text: `text-slate-600 dark:text-slate-400`
   - All backgrounds: use dark variants as shown above

7. **Skeleton Loading:**
   - Show 3 cards as empty boxes with animate-pulse
   - Maintain same layout as final render (prevent layout shift)

## Test Steps

1. Run test: `npm test -- DashboardStats.test.tsx` (should fail initially)
2. Implement component
3. Run test again: `npm test -- DashboardStats.test.tsx` (should pass)
4. Commit with message: "feat: add DashboardStats component with sticky header and Find Doctors button"

## Global Constraints

- **Font:** Inter (already configured globally)
- **Dark Mode:** All components must support `dark:` Tailwind variants
- **Responsive:** Mobile-first (< 768px), tablet (768-1023px), desktop (1024px+)
- **Icons:** Use Lucide React icons (FileText, Stethoscope, CheckCircle)
- **API Base:** `/api/v1` endpoints
- **Error Handling:** Graceful fallbacks, user-friendly messages, no console errors
- **Accessibility:** WCAG AA minimum contrast, semantic HTML
- **Performance:** Component-level code splitting, lazy-load below-fold sections
