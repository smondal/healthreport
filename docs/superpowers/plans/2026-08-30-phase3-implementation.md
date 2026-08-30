# Phase 3 Implementation Plan

**Scope:** Complete implementation of Phase 3 features (email, charts, recommendations, sharing, WebSockets)  
**Timeline:** 3 weeks  
**Status:** Ready to Start

---

## Task List

### Sprint 1: Email Notifications & WebSocket Foundation

#### Task 1.1: Email Notifications Setup
**Goal:** Users receive email when reports complete  
**Steps:**
1. Create `ReportCompletionMailer` class with HTML template
2. Add `emails` table migration
3. Add `notification_preferences` to users table
4. Update `ProcessReportJob` to trigger email after completion
5. Create email settings page in frontend
6. Test email delivery with test SMTP
7. Verify: Process report → email received within 2 minutes

**Files to Create/Modify:**
- `backend/app/mailers/report_completion_mailer.rb` (new)
- `backend/app/views/report_completion_mailer/*` (new templates)
- `backend/db/migrate/*_create_emails_table.rb` (new)
- `backend/app/models/email.rb` (new)
- `backend/app/jobs/send_completion_email_job.rb` (new)
- `web/app/settings/notifications.tsx` (new)

#### Task 1.2: WebSocket Setup & Report Channel
**Goal:** Real-time status updates replace polling  
**Steps:**
1. Enable ActionCable in Rails
2. Create `ReportStatusChannel`
3. Update `ReportsController#create` to broadcast subscription
4. Update `ProcessReportJob` to broadcast progress updates
5. Create frontend WebSocket hook in React
6. Update upload page to use WebSocket instead of polling
7. Add fallback to polling if WebSocket disconnects
8. Test: Upload file → see real-time status updates

**Files to Create/Modify:**
- `backend/app/channels/report_status_channel.rb` (new)
- `backend/config/cable.yml` (enable ActionCable)
- `backend/app/jobs/process_report_job.rb` (add broadcasts)
- `web/app/hooks/useReportStatus.ts` (new)
- `web/app/reports/upload/page.tsx` (replace polling)

---

### Sprint 2: Charts & Visualizations

#### Task 2.1: Install Chart Library & Create Chart Components
**Goal:** Display health trends visually  
**Steps:**
1. Install Recharts (or Chart.js) in frontend
2. Create `TrendChart` component
3. Create `LineChart` component for lab values
4. Create `AreaChart` for risk zones
5. Create time range selector (3mo, 6mo, 1yr, all)
6. Test: Open dashboard → see trending chart for selected lab

**Files to Create/Modify:**
- `web/package.json` (add Recharts)
- `web/app/components/TrendChart.tsx` (new)
- `web/app/components/LineChart.tsx` (new)
- `web/app/components/AreaChart.tsx` (new)
- `web/app/reports/[id]/page.tsx` (add chart)

#### Task 2.2: Backend Trends API
**Goal:** Provide formatted data for charts  
**Steps:**
1. Create `GET /api/v1/trends/:test_name/chart-data` endpoint
2. Format response: {dates: [], values: [], min_ref, max_ref}
3. Support time range filtering
4. Create `GET /api/v1/users/health-summary` aggregate endpoint
5. Cache results (update on new report)

**Files to Create/Modify:**
- `backend/app/controllers/api/v1/trends_controller.rb` (new)
- `backend/app/services/trend_formatter.rb` (new)

---

### Sprint 3: AI Recommendations & Report Sharing

#### Task 3.1: AI Health Recommendations
**Goal:** Generate personalized health advice  
**Steps:**
1. Create `HealthRecommendation` model & migration
2. Create `RecommendationGenerator` service
3. Update `ProcessReportJob` to call generator after analysis
4. Prompt Claude with: labs → lifestyle/diet/exercise suggestions
5. Parse response into categories (diet, exercise, medical, lifestyle)
6. Store recommendations in database
7. Frontend: Display recommendations on dashboard
8. Test: Process report → see recommendations appear

**Files to Create/Modify:**
- `backend/app/models/health_recommendation.rb` (new)
- `backend/db/migrate/*_create_health_recommendations.rb` (new)
- `backend/app/services/recommendation_generator.rb` (new)
- `backend/app/jobs/process_report_job.rb` (add generator call)
- `web/app/components/RecommendationsCard.tsx` (new)
- `web/app/reports/[id]/page.tsx` (add recommendations)

#### Task 3.2: Secure Report Sharing
**Goal:** Share reports with doctors securely  
**Steps:**
1. Create `ReportShare` model & migration
2. Generate secure tokens (32-char base64)
3. Create `POST /api/v1/reports/:id/shares` endpoint
4. Create `GET /api/v1/shares/:token` public endpoint
5. Implement expiration validation
6. Create share history & revoke functionality
7. Frontend: Share modal + share list
8. Test: Share report → use link in incognito → verify access expires

**Files to Create/Modify:**
- `backend/app/models/report_share.rb` (new)
- `backend/db/migrate/*_create_report_shares.rb` (new)
- `backend/app/controllers/api/v1/report_shares_controller.rb` (new)
- `backend/app/controllers/api/v1/shares_controller.rb` (new, public)
- `web/app/components/ShareModal.tsx` (new)
- `web/app/reports/[id]/shares.tsx` (new)
- `web/app/shared/:token/page.tsx` (new, public)

#### Task 3.3: Health Alerts (Bonus)
**Goal:** Warn when lab values are concerning  
**Steps:**
1. Create `HealthAlert` model
2. Check findings against reference ranges on report completion
3. Create critical/warning/info alert tiers
4. Send email alerts for critical findings
5. Display alerts on dashboard with action buttons

---

## Testing Checklist

### Email Notifications
- [ ] Process report → email received
- [ ] Email contains findings table
- [ ] Notification settings toggle works
- [ ] Unsubscribe link works

### WebSocket
- [ ] Upload → real-time status updates
- [ ] Connection persists across browser refresh
- [ ] Graceful fallback to polling if WebSocket fails
- [ ] Multiple concurrent connections work

### Charts
- [ ] Chart displays on dashboard
- [ ] Time range filters work (3mo, 6mo, 1yr)
- [ ] Y-axis shows reference ranges
- [ ] Mobile-responsive

### Recommendations
- [ ] Recommendations appear after processing
- [ ] Grouped by category
- [ ] Color-coded by urgency
- [ ] Can mark as read/archive

### Sharing
- [ ] Generate share link
- [ ] Link works in incognito
- [ ] Expiration enforced
- [ ] Revoke works immediately
- [ ] Audit log tracks accesses

---

## Deployment Steps

1. Run migrations: `rake db:migrate`
2. Restart Rails server: `bin/rails s`
3. Rebuild Next.js: `npm run build`
4. Start Next.js: `npm run dev`
5. Verify all features work end-to-end
6. Commit: `git commit -am "Complete Phase 3 implementation"`

---

## Success Criteria

✅ All 5 features implemented and tested  
✅ No Phase 2 regressions  
✅ Mobile-responsive across all new features  
✅ Error handling & edge cases covered  
✅ All endpoints documented in API  

---
