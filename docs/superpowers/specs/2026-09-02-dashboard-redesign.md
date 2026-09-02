# Dashboard Redesign Specification
**Date:** 2026-09-02  
**Status:** Design Phase  
**Approach:** Hero + Segmented Sections with Sticky Navigation

---

## Overview

Redesign the main dashboard to provide a comprehensive health overview with clear information hierarchy, immediate action opportunities, and seamless navigation to key features. The new dashboard prioritizes recent activity, enables quick access to Find Doctors, and presents health insights in digestible sections.

---

## Architecture & Layout

### Page Structure (Mobile-First Responsive)
```
┌─────────────────────────────────────┐
│  Header + Quick Stats Bar           │  (sticky on desktop)
├─────────────────────────────────────┤
│  Hero Section (Welcome + Upload)    │
├─────────────────────────────────────┤
│  Recent Report Card (with metrics)  │
├─────────────────────────────────────┤
│  Health Metrics Section             │
├─────────────────────────────────────┤
│  Recent Test Results                │
├─────────────────────────────────────┤
│  Family Members (if applicable)     │
├─────────────────────────────────────┤
│  Personalized Recommendations       │
├─────────────────────────────────────┤
│  Features Grid (6 cards)            │
├─────────────────────────────────────┤
│  Health Tips & Insights             │
├─────────────────────────────────────┤
│  Medical Disclaimer                 │
└─────────────────────────────────────┘
```

---

## Component Details

### 1. Header + Quick Stats Bar (Sticky)
**Desktop:** Sticky bar at top showing: Medical Reports count | Doctors Available | Health Status
**Mobile:** Collapses to hamburger, stats accessible via drawer
**Action Button:** Floating "Find Doctors" button (bottom-right on mobile, top-right on desktop) or sticky in header

**Styling:**
- Background: `bg-white dark:bg-slate-900` with subtle shadow
- Stats in 3-column layout (desktop) / stacked (mobile)
- Each stat: Icon + label + value
- Color-coded: Blue (Reports) | Green (Doctors) | Purple (Health)

---

### 2. Hero Section
**Purpose:** Primary CTA + warm welcome

**Elements:**
- Welcome message: "Welcome back, [User]"
- Subheading: "Track your health journey with AI insights"
- Primary CTA: "Upload Medical Report" (button, large)
- Secondary CTA: "View All Reports" (link/outline button)
- Background: Subtle gradient (light blue/purple to white in light mode; dark blue/slate in dark mode)
- Icon: Optional stethoscope or health icon

**Responsive:** Full-width on mobile, max-width container on desktop
**Loading State:** Show skeleton if stats not loaded

---

### 3. Recent Report Card
**Purpose:** Immediate insight into latest activity

**Elements:**
- Title: "Latest Report"
- Report name/date
- Status badge (e.g., "Analysis Complete" / "Processing")
- Key metrics preview (3-4 top findings from analysis)
- "View Full Analysis" button
- Optional: Quick recommendation snippet

**Styling:**
- Card: `bg-white dark:bg-slate-800 rounded-xl shadow-md border-l-4 border-blue-500`
- Metrics displayed as small badges or mini-cards
- Hover effect: shadow lift, subtle scale

**Data Flow:** 
- Fetch latest report from API
- Display AI-extracted key findings
- Link to `/reports/[reportId]`

---

### 4. Health Metrics Section
**Purpose:** Visual summary of health data from latest report

**Layout (Desktop):** 3-column grid | (Mobile): Stacked cards

**Elements per Metric Card:**
- Metric name (e.g., "Blood Glucose")
- Value (e.g., "120 mg/dL")
- Status indicator (Normal/Warning/Alert)
- Trend mini-chart (optional sparkline if data available)

**Styling:**
- Use semantic colors: Green (Normal) | Yellow (Warning) | Red (Alert)
- Each card: `rounded-lg p-4 bg-opacity-10 border-l-4`
- Value: Large bold text
- Label: Smaller, muted text

**Data Source:** Parse latest report's extracted health data
**Fallback:** Show "No metrics available" if report doesn't contain structured health data

---

### 5. Recent Test Results Section
**Purpose:** Chronological view of latest tests/reports

**Layout:** Horizontal scroll (mobile) / 2-column grid (tablet) / 3-column grid (desktop)

**Elements per Card:**
- Test/Report name
- Date
- Brief summary (1-2 lines)
- Status icon
- Link to full report

**Styling:**
- Card: Minimal, clean design
- Hover: Border highlight, pointer hand
- Link: Uses NextLink to `/reports/[id]`

**Data Flow:**
- Fetch 6-8 most recent reports from API
- Display summary (title, date, status)
- Clicking opens full report view

---

### 6. Family Members Section
**Purpose:** Quick access to family member health profiles (if in family group)

**Conditional Display:** Only show if user is in a family group

**Layout:** Horizontal cards, max 4 visible (scroll on mobile)

**Elements per Card:**
- Member name
- Member avatar/initials
- Health status badge (if available)
- "View Profile" link

**Styling:**
- Card: Circular avatar + name + status
- Hover: Show "View Profile" button overlay
- Link to `/family/[memberId]` or family dashboard

**Data Source:** Fetch family members from API (requires family sharing feature setup)

---

### 7. Personalized Recommendations Section
**Purpose:** AI-generated health insights and next steps

**Layout:** 1-2 column grid (stacked on mobile)

**Elements:**
- Recommendation title (e.g., "Follow-up Cardiology Visit Recommended")
- Brief description
- Priority badge (High/Medium/Low)
- "Learn More" or "Take Action" CTA

**Styling:**
- Background: Gradient (subtle color per priority level)
- Icon: Relevant to recommendation type
- Border-left accent color

**Data Source:** 
- Parse from latest report's AI analysis
- Extract actionable recommendations
- Fallback: Show generic recommendations if none in report

---

### 8. Features Grid (Existing)
**Purpose:** Navigation to major features

**Layout:** 3-column (desktop) / 2-column (tablet) / 1-column (mobile)

**Cards:**
1. Get Recommendations → `/reports`
2. Your Reports → `/reports`
3. Health Trends → `/reports/trends`
4. Diet Plans → `/diet` (or `/reports` if diet not separate)
5. Find Doctors → `/doctors`
6. My Profile → `/profile`

**Styling:** Keep existing hover effects + scale animations

---

### 9. Health Tips & Insights Section (Existing)
Keep as-is (useful educational content)

---

### 10. Medical Disclaimer (Existing)
Keep as-is (legal requirement)

---

## Find Doctors Accessibility (Multi-Point Access)
1. **Sticky Header Button** (always visible)
2. **Quick Stats Card** in header bar
3. **Feature Card** in features grid
4. **Inline CTA** in recommendations section (if relevant)

This ensures users can access doctor search without scrolling, following common SaaS patterns.

---

## Data Loading & States

### Initial Load
- Show skeleton loaders for all sections
- Stats bar loads first (critical)
- Recent report loads second (primary content)
- Other sections lazy-load below fold

### Empty States
- No recent reports: Show "No reports yet" with upload CTA
- No metrics: Show "Upload a report to see health metrics"
- No family members: Hide section entirely
- No recommendations: Show generic health tips

### Error States
- Failed to fetch stats: Show error message, retry button
- Failed to fetch recent report: Show "Unable to load recent report" + link to reports page
- API timeout: Show user-friendly error with retry

---

## Responsive Design

### Desktop (1024px+)
- Header: Full stats bar, sticky
- Content: Max-width 1200px container
- Metrics: 3-column grid
- Test Results: 3-column grid
- Family: Horizontal scroll, 4 visible

### Tablet (768px - 1023px)
- Header: Stats bar, potentially stacked
- Metrics: 2-column grid
- Test Results: 2-column grid
- Family: Horizontal scroll, 2-3 visible

### Mobile (< 768px)
- Header: Hamburger menu, collapsed stats
- Content: Full-width with padding
- Metrics: 1-column stack
- Test Results: Horizontal scroll (1 visible + scroll indicator)
- Family: Horizontal scroll

---

## Dark Mode Support

- All colors use Tailwind dark: variants
- Background: `bg-white dark:bg-slate-900`
- Text: Proper contrast ratios (WCAG AA minimum)
- Borders: `border-slate-200 dark:border-slate-700`
- Icons: Color-coded (blue, green, red) with sufficient contrast in dark mode

---

## Interactions & Animations

### Hover Effects (Desktop)
- Cards: Shadow lift + 2px scale
- Buttons: Color shift + slight translate
- Links: Underline + color change

### Click Behavior
- All report links use NextLink for client-side navigation
- Buttons use router.push for programmatic navigation
- External doctor links (if applicable) open in new tab

### Loading Animations
- Skeleton shimmer effect
- Smooth fade-in for loaded content
- No janky layout shifts (use proper height placeholders)

---

## API Requirements

### Endpoints to Call
1. `GET /api/v1/stats` → Returns: reports_count, available_doctors, health_status
2. `GET /api/v1/reports?limit=1` → Returns: latest report with analysis
3. `GET /api/v1/reports?limit=8` → Returns: recent reports for test results section
4. `GET /api/v1/family/members` → Returns: family member data (if applicable)
5. `GET /api/v1/recommendations` → Returns: AI-generated recommendations from latest report

### Error Handling
- Graceful fallbacks if any API fails
- User sees meaningful error messages, not technical errors
- Retry buttons for failed sections

---

## Performance Considerations

- **Code Splitting:** Lazy-load features grid, health tips section
- **Image Optimization:** Compress avatars, icons
- **Caching:** Cache stats for 5 minutes (user can manually refresh)
- **Prioritization:** Load header stats + recent report first, other sections can lazy-load
- **Font:** Inter (already set globally) renders properly at all sizes

---

## Success Criteria

✅ Dashboard loads in < 2 seconds (with cached API responses)  
✅ All sections render correctly on mobile/tablet/desktop  
✅ Recent report visible without scrolling on most devices  
✅ Find Doctors accessible from at least 3 locations  
✅ Dark mode works without contrast issues  
✅ Empty states show helpful messaging  
✅ Family members display correctly (if in family group)  
✅ All links navigate correctly  
✅ Loading states show smooth skeletons  

---

## Files to Modify

- `web/app/dashboard/page.tsx` — Main dashboard component
- `web/app/components/DashboardStats.tsx` (new) — Stats bar component
- `web/app/components/RecentReportCard.tsx` (new) — Recent report display
- `web/app/components/HealthMetricsSection.tsx` (new) — Metrics visualization
- `web/app/components/RecentTestResults.tsx` (new) — Test results grid
- `web/app/components/FamilyMembersSection.tsx` (exists/enhance) — Family cards
- `web/app/components/RecommendationsSection.tsx` (new) — Recommendations display

---

## Next Steps

1. Review spec and approve
2. Invoke writing-plans skill for implementation plan
3. Implement component by component
4. Test on multiple devices and browsers
5. Verify all API integrations work
6. Conduct accessibility audit (WCAG AA)
