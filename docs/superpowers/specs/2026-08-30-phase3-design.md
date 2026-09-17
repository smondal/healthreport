# Phase 3 Design: Enhanced Analytics, Sharing, and AI Recommendations

**Date:** 2026-08-30  
**Version:** 1.0  
**Status:** Design In Progress  
**Scope:** Email notifications → dashboard charts/trends → AI health recommendations → secure report sharing → real-time updates

---

## Overview

Phase 3 transforms RxAnalyze from a basic report analyzer into a comprehensive health intelligence platform with social collaboration and predictive insights.

**Key Features:**
1. **Email Notifications** - Users get email alerts when reports finish processing
2. **Timeline Charts** - Visual dashboards showing health trends over months/years
3. **AI Health Recommendations** - Personalized lifestyle, diet, and medical follow-up suggestions
4. **Secure Report Sharing** - Share reports with doctors/family via secure links with expiration
5. **WebSocket Real-time Updates** - Live status updates replacing polling
6. **Health Alerts** - Automated alerts when lab values enter warning zones

---

## Feature 1: Email Notifications

### Database Changes
- Add `emails` table: user_id, recipient, subject, body, sent_at, email_type
- Add `user_emails.notification_preferences` JSON: completion_alerts, critical_alerts, weekly_digest

### Backend Implementation
- Create `ReportCompletionMailer` ActionMailer class
- Trigger email after report.update(processing_status: 'completed')
- Include: report summary, key findings, next steps link
- Template: HTML email with lab results table + analysis summary

### Frontend Changes
- Settings page: Email notification preferences toggle
- Notification history view

### Timeline: 2-3 days

---

## Feature 2: Timeline Charts & Trends

### Database Changes
- `report_trends` already exists, add `trend_visualizations` table for cached chart data

### Frontend Components
- Install Chart.js or Recharts library
- Create `TrendChart` component showing 3-month, 6-month, 1-year views
- Components:
  - `LineChart` - Lab value trends over time
  - `AreaChart` - Risk level bands (safe/warning/critical)
  - `ComparisonChart` - Current vs historical baseline

### Backend Enhancements
- Endpoint: `GET /api/v1/users/health-summary` - aggregate stats
- Endpoint: `GET /api/v1/trends/:test_name/chart-data` - formatted for charts

### UI/UX
- Dashboard: Add "View Trends" tab showing charts
- Filter by time range: 3mo, 6mo, 1yr, all-time
- Export as PDF option

### Timeline: 3-4 days

---

## Feature 3: AI Health Recommendations

### Database Changes
- Add `health_recommendations` table:
  - user_id, recommendation_type, category, text, urgency, created_at
  - Types: diet, lifestyle, exercise, medical_followup, monitoring

### Backend Implementation
- Create `RecommendationGenerator` service
- Trigger after report analysis completes
- Prompts to Claude:
  1. Based on these lab results and trends, what lifestyle changes would help?
  2. What foods should be prioritized or avoided?
  3. What exercises are recommended?
  4. Does this require urgent doctor follow-up?
  5. What should be monitored weekly/monthly?

### Model
```ruby
class HealthRecommendation < ApplicationRecord
  belongs_to :user
  validates :text, :category, :urgency, presence: true
  enum urgency: { low: 0, medium: 1, high: 2, critical: 3 }
end
```

### Frontend
- Recommendations card on dashboard
- Group by category: Diet, Exercise, Lifestyle, Medical
- Color-coded by urgency
- Mark as "read" / archive

### Timeline: 3-4 days

---

## Feature 4: Secure Report Sharing

### Database Changes
- Add `report_shares` table:
  - id, report_id, shared_by_user_id, recipient_email, share_token, expires_at, created_at
  - shared_by_user_id references users (who initiated the share)

### Backend Implementation
- Endpoint: `POST /api/v1/reports/:id/shares`
  - Params: recipient_email, expiration_days (1-90)
  - Returns: share_token, share_url
- Endpoint: `GET /api/v1/shares/:share_token` (public, no auth)
  - Validate token not expired
  - Return report data anonymized (no user details)
  - Log access for audit trail
- Endpoint: `DELETE /api/v1/reports/:id/shares/:share_token`

### Frontend
- Report detail page: "Share with Doctor" button
- Modal: Enter recipient email + expiration
- Share link (copyable): `healthreport.com/shared/:share_token`
- List of active shares with revoke option

### Security
- Share tokens: 32-char random base64
- Expiration: default 7 days, max 90 days
- One-time view option (revoke after first access)
- Audit log: track all share accesses

### Timeline: 2-3 days

---

## Feature 5: WebSocket Real-time Updates

### Technology
- ActionCable (Rails native WebSocket support)
- Channel: `ReportStatusChannel`

### Implementation
- Create `ReportStatusChannel` broadcast channel
- Subscribe: `/cable?report_id=:id`
- Broadcast events:
  1. `report_status_changed` - processing → completed/failed
  2. `progress_update` - 0%, 25%, 50%, 75%, 100%
  3. `error_occurred` - real-time error notification

### Frontend
- Replace polling with WebSocket subscription
- On connect: subscribe to channel
- On message: update report status in real-time
- Fallback: revert to polling if WebSocket fails

### Timeline: 2 days

---

## Implementation Order

1. **Week 1:**
   - Email Notifications (quick win, high value)
   - WebSocket Updates (technical foundation)

2. **Week 2:**
   - Timeline Charts (visual impact)
   - AI Recommendations (high user value)

3. **Week 3:**
   - Report Sharing (collaboration feature)
   - Health Alerts (safety feature)

---

## Testing Strategy

- Unit tests for all new services
- Integration tests for email delivery
- E2E tests for sharing flow
- WebSocket connection tests
- Load test: 1000 concurrent connections

---

## Success Criteria

✅ Users receive completion emails within 2 minutes  
✅ Charts load and display trends in <1 second  
✅ Recommendations appear on every report  
✅ Share links work and expire correctly  
✅ WebSocket updates happen in <500ms  
✅ All features work on desktop + mobile  

---
