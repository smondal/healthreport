# Health Recommendations Page

## Overview

The Health Recommendations page displays personalized, AI-generated health recommendations based on a user's medical report. It's located at `/reports/:id/recommendations` and provides actionable guidance organized by category and urgency level.

## Features

### 1. **Organized Recommendations**
- **Urgent Actions** (Critical & High Priority) - Red/Orange badges
- **Diet & Nutrition** - Green category with links to diet plans
- **Exercise & Activity** - Blue category
- **Lifestyle Changes** - Purple category
- **Doctor Consultations** - Indigo category with specialist finder links
- **Follow-up Tests** - Cyan category

### 2. **Expandable Sections**
Each recommendation category is collapsible/expandable, allowing users to focus on priorities or expand as needed.

### 3. **Priority Indicators**
- 🔴 **Urgent** (Critical priority)
- 🟠 **Important** (High priority)
- 🟡 **Moderate** (Medium priority)
- 🟢 **General** (Low priority)

### 4. **Interactive Features**
- **Print** - Generate a printable version of recommendations
- **Share** - Copy the link to clipboard and share with healthcare providers
- **Refresh** - Reload recommendations if they're still being generated
- **Action Buttons** - Links to related pages:
  - View Diet Plan
  - Find Specialists
  - Schedule Tests

### 5. **Summary Statistics**
Quick overview showing:
- Total recommendations count
- Number of critical items requiring immediate attention
- Number of action categories

## Data Structure

### Recommendation Interface

```typescript
interface Recommendation {
  id: string;
  type: 'lifestyle' | 'dietary' | 'medical_followup' | 'general';
  category: 'diet' | 'exercise' | 'lifestyle' | 'medical' | 'monitoring';
  text: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}
```

### API Endpoints Used

1. **Get Report Information**
   ```
   GET /api/v1/reports/:id/dashboard
   ```
   Returns basic report information (filename, dates, etc.)

2. **Get Recommendations for Report**
   ```
   GET /api/v1/reports/:id/recommendations
   ```
   Returns array of recommendations generated for this specific report

3. **Fallback: Get All User Recommendations**
   ```
   GET /api/v1/users/recommendations
   ```
   Used if report-specific recommendations aren't available yet

## Component Structure

### Main Page Component (`page.tsx`)

The page component handles:
- Authentication checks
- Data fetching (report + recommendations)
- State management (loading, errors, expanded sections)
- Section rendering and organization
- Print and share functionality

### Key Functions

#### `formatDate(dateString: string): string`
Formats date strings to readable format (e.g., "Jan 15, 2026")

#### `toggleSection(section: string): void`
Expands/collapses recommendation sections

#### `handleShare(): Promise<void>`
Copies the current page URL to clipboard

#### `handlePrint(): void`
Triggers browser print dialog

#### `getUrgencyColor(urgency: string): string`
Returns Tailwind CSS classes for urgency-based coloring

#### `getUrgencyLabel(urgency: string): string`
Returns emoji + label for urgency level

## Utility Hooks & Functions

### `useRecommendations()` Hook
Located in `/lib/useRecommendations.ts`

Provides:
- Section expansion state management
- Share functionality with toast messages
- Print functionality
- Filtering and sorting utilities
- Color and label mapping functions

**Usage:**
```typescript
const { expandedSections, toggleSection, handleShare, handlePrint } = useRecommendations();
```

## Styling

### Color Scheme
- **Urgent/Critical**: Red (#dc2626)
- **Important/High**: Orange (#ea580c)
- **Moderate/Medium**: Yellow (#eab308)
- **General/Low**: Green (#15803d)
- **Diet**: Green (#15803d)
- **Exercise**: Blue (#1e40af)
- **Lifestyle**: Purple (#6b21a8)
- **Medical**: Indigo (#312e81)
- **Monitoring**: Cyan (#0891b2)

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Grid layouts adapt from 1 to multiple columns
- Full-width card layout on mobile
- Multi-column grid on desktop (md and lg breakpoints)

### Print Styles
- Hides navigation and action buttons
- Maintains readability of content
- Optimizes for paper output

## Loading & Error States

### Loading State
Shows a spinner with "Loading recommendations..." message

### Error State
Displays error banner with icon and message
Allows user to:
- Go back to main report
- Refresh the page
- Try again later

### Empty State
When no recommendations exist yet:
- Shows informative message
- Provides refresh button
- Suggests waiting for recommendations to be generated

## Medical Disclaimer

A prominent disclaimer appears at the top of the page:
> "These AI-generated recommendations are for informational purposes only. Always consult with a qualified healthcare professional before making any health decisions."

## Navigation

### Available Links
- **Back to Report** - Returns to `/reports/:id`
- **View Diet Plan** - Links to `/reports/:id/diet`
- **Find Specialists** - Links to `/doctors?report=:id`
- **Back Navigation** - Top-left back arrow

### Breadcrumb Navigation
```
Dashboard > Reports > [Report Name] > Recommendations
```

## Performance Considerations

1. **Lazy Loading**: Sections are collapsed by default and expand on demand
2. **Memoization**: Consider using `useMemo` for expensive calculations
3. **API Caching**: Recommendations are fetched once per page load
4. **Print Optimization**: CSS media queries hide unnecessary elements

## Future Enhancements

1. **Export to PDF** - Download recommendations as PDF
2. **Email Recommendations** - Send to email address
3. **AI Chat** - Ask follow-up questions about recommendations
4. **Progress Tracking** - Track completion of recommendations
5. **Personalized Notes** - Add custom notes to recommendations
6. **Recommendation Analytics** - Charts showing recommendation trends
7. **Doctor Notes** - Sync with doctor consultation notes
8. **Reminder Notifications** - Push notifications for important actions

## Testing

### Unit Tests
Test individual functions:
- `getUrgencyColor()`
- `getUrgencyLabel()`
- `groupRecommendations()`
- `formatRecommendationDate()`

### Integration Tests
Test page interactions:
- Toggle sections
- Share functionality
- Print functionality
- Navigation between pages

### E2E Tests
Test full user flows:
- Load recommendations
- Expand sections
- Click action buttons
- Print and share

## Accessibility

- ✅ Semantic HTML structure
- ✅ ARIA labels for icons
- ✅ Keyboard navigation support
- ✅ Color contrast compliance
- ✅ Screen reader friendly
- ✅ Focus indicators on interactive elements

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Dependencies

- **React 18+** - UI framework
- **Next.js 14+** - Framework with dynamic routing
- **Tailwind CSS** - Styling
- **Lucide React** - Icon library
- **TypeScript** - Type safety

## File Structure

```
web/
├── app/
│   ├── reports/
│   │   └── [id]/
│   │       └── recommendations/
│   │           ├── page.tsx                 # Main page component
│   │           └── README.md                # This file
├── types/
│   └── recommendations.ts                   # TypeScript interfaces
├── lib/
│   └── useRecommendations.ts               # Utility hooks & functions
```

## Configuration

No additional configuration needed. The component uses:
- Environment variable: `NEXT_PUBLIC_API_URL` for API calls
- Authentication via `useAuth()` hook
- Translations via `useTranslations()` hook
