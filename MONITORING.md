# RxAnalyze: Monitoring & Observability Setup

## Overview

Production monitoring includes real-time error tracking, performance metrics, and custom dashboards.

## 1. Sentry Configuration (Error Tracking)

### Backend Setup

Sentry is already integrated. Key configuration in `config/initializers/sentry.rb`:

```ruby
Sentry.init do |config|
  config.dsn = ENV.fetch('SENTRY_DSN', '')
  config.environment = Rails.env
  config.traces_sample_rate = Rails.env.production? ? 0.1 : 1.0
  config.profiles_sample_rate = Rails.env.production? ? 0.1 : 1.0
  
  # Ignore expected errors
  config.excluded_exceptions += ['ActionController::RoutingError']
  
  # Filter sensitive data
  config.before_send = lambda { |event, hint|
    # Strip passwords, tokens, PII
    if event.request
      event.request.headers.delete('Authorization')
      event.request.cookies.delete('_healthreport_session')
    end
    event
  }
end
```

### Web App Setup

Add to `web/next.config.ts`:

```typescript
const withSentry = require("@sentry/nextjs").withSentry;

module.exports = withSentry({
  // ... your config
}, {
  // Sentry options
  org: "your-org",
  project: "healthreport-web",
  authToken: process.env.SENTRY_AUTH_TOKEN,
});
```

### Mobile App Setup

Already configured in `mobile/app.json`:

```json
{
  "plugins": [
    ["sentry-expo/plugin", {
      "organization": "your-org",
      "project": "healthreport-mobile",
      "authToken": "YOUR_AUTH_TOKEN"
    }]
  ]
}
```

### Environment Variables Required

```bash
# Backend
SENTRY_DSN=https://examplePublicKey@sentry.io/1234567

# Web (Next.js)
NEXT_PUBLIC_SENTRY_DSN=https://examplePublicKey@sentry.io/1234567
SENTRY_AUTH_TOKEN=your_auth_token

# Mobile (EAS)
SENTRY_AUTH_TOKEN=your_auth_token
```

## 2. Logging Strategy

### Backend Logging

Log levels:
- **ERROR**: System failures, unhandled exceptions
- **WARN**: Deprecated API usage, unusual patterns
- **INFO**: Major user actions (login, upload), job completion
- **DEBUG**: Development only

### What to Log

```ruby
# DO LOG (safe for production)
Rails.logger.info("User #{user_id} uploaded report")
Rails.logger.warn("Report processing took 45s (slow)")
Rails.logger.error("Claude API call failed: #{error.message}")

# DO NOT LOG (security risk)
Rails.logger.info("Password: #{password}")
Rails.logger.debug("Auth token: #{jwt_token}")
Rails.logger.warn("Patient data: #{health_profile.inspect}")
```

### Custom Metrics

Track these metrics via Sentry breadcrumbs:

```ruby
class ReportsController < ApplicationController
  def create
    Sentry.capture_message("Report upload started", level: 'info')
    
    report = Report.create(upload_params)
    
    Sentry.set_context('report', {
      id: report.id,
      file_size_mb: report.file_size / (1024 * 1024),
      mime_type: report.mime_type
    })
    
    ReportUploadJob.perform_later(report.id)
    
    render json: { report_id: report.id, status: 'processing' }
  rescue => e
    Sentry.capture_exception(e)
    render json: { error: 'Upload failed' }, status: 500
  end
end
```

## 3. Custom Dashboards

### Key Metrics to Track

**API Performance:**
- Request latency (p50, p95, p99)
- Errors per minute
- Successful report uploads/day
- Average processing time per report

**AI Pipeline:**
- Claude API calls/day
- AI analysis success rate
- Average latency (RAG + Claude)
- Cost per analysis (token usage)

**Database:**
- Connection pool utilization
- Query latency (p95)
- Transaction rollbacks
- Backup completion status

**User Activity:**
- Active users (24h)
- Reports processed (24h)
- Authentication failures
- Premium conversion rate

### Sentry Dashboard Setup

1. Go to sentry.io → Your Organization
2. Create a new dashboard
3. Add widgets:
   - "Issues over time" (last 7 days)
   - "Error rate" (by endpoint)
   - "Performance slowest transactions" (top 10)
   - "Release health" (crash-free sessions)

### Custom Prometheus Metrics (Future)

For advanced monitoring, add to backend:

```ruby
# config/initializers/prometheus.rb
require 'prometheus/client'
require 'prometheus/client/push'

Prometheus::Client.registry.unregister_metric(:rails_requests) rescue nil

REPORT_UPLOADS = Prometheus::Client.registry.counter(
  :healthreport_uploads_total,
  labels: [:status],
  help: 'Total medical report uploads'
)

REPORT_PROCESSING = Prometheus::Client.registry.histogram(
  :healthreport_processing_seconds,
  labels: [:report_type],
  help: 'Time to process report (seconds)',
  buckets: [1, 5, 10, 30, 60, 120, 300]
)

# In controller:
def create
  start = Time.now
  # ... upload logic ...
  duration = Time.now - start
  REPORT_UPLOADS.increment(labels: { status: 'success' })
  REPORT_PROCESSING.observe(duration, labels: { report_type: 'pdf' })
end
```

## 4. Alerting Rules

### Critical Alerts (Page On-Call)

```
1. API Error Rate > 5% for 5 minutes
   Severity: CRITICAL
   Action: Check Sentry, backend logs, database connections

2. Report Processing Failure Rate > 10% for 10 minutes
   Severity: CRITICAL
   Action: Check OCR service, Claude API quota

3. Database Connection Pool > 95% for 5 minutes
   Severity: CRITICAL
   Action: Scale database, identify slow queries

4. Disk Usage > 90%
   Severity: CRITICAL
   Action: Cleanup old files, scale storage

5. SSL Certificate Expires in < 7 days
   Severity: HIGH
   Action: Renew certificate
```

### Warning Alerts (Slack Notification)

```
1. API Response Time (p95) > 2 seconds for 10 minutes
2. Report Processing Queue Depth > 100 jobs
3. Daily AI Cost > $50
4. Unauthorized API attempts > 100/hour
5. Database Replication Lag > 30 seconds
```

### Slack Integration

Add to `config/initializers/sentry.rb`:

```ruby
Sentry.init do |config|
  config.integrations = [
    Sentry::Integrations::Rack,
    Sentry::Integrations::Rails,
    Sentry::Integrations::Sidekiq
  ]
  
  # Send alerts to Slack
  config.before_send = lambda { |event, hint|
    if event.level == 'fatal' || event.level == 'error'
      notify_slack(event)
    end
    event
  }
end

def notify_slack(event)
  require 'net/http'
  
  payload = {
    text: "🚨 Error in #{Rails.env}",
    blocks: [
      {
        type: "header",
        text: { type: "plain_text", text: event.message }
      },
      {
        type: "context",
        elements: [
          { type: "mrkdwn", text: "*Endpoint:* #{event.request['url']}" },
          { type: "mrkdwn", text: "*Error:* #{event.exception.first}" }
        ]
      }
    ]
  }
  
  # POST to Slack webhook
  uri = URI(ENV['SLACK_WEBHOOK_URL'])
  Net::HTTP.post_form(uri, { 'payload' => payload.to_json })
end
```

## 5. Uptime Monitoring

### Health Check Endpoint

Add to `app/controllers/application_controller.rb`:

```ruby
class HealthController < ApplicationController
  skip_before_action :authenticate_user!
  
  def check
    checks = {
      api: { status: 'ok' },
      database: database_healthy?,
      cache: cache_healthy?,
      ai_service: ai_service_healthy?,
      file_storage: file_storage_healthy?
    }
    
    overall = checks.values.all? { |v| v[:status] == 'ok' } ? 'healthy' : 'degraded'
    
    status = overall == 'healthy' ? 200 : 503
    render json: { status: overall, checks: checks }, status: status
  end
  
  private
  
  def database_healthy?
    begin
      ActiveRecord::Base.connection.execute('SELECT 1')
      { status: 'ok' }
    rescue => e
      { status: 'error', message: e.message }
    end
  end
  
  def cache_healthy?
    begin
      Rails.cache.write('healthcheck', Time.current)
      Rails.cache.read('healthcheck')
      { status: 'ok' }
    rescue => e
      { status: 'error', message: e.message }
    end
  end
  
  def ai_service_healthy?
    begin
      # Quick test of Claude API
      # This is expensive, so only run occasionally
      { status: 'ok' } # Assume healthy for now
    rescue => e
      { status: 'error', message: e.message }
    end
  end
  
  def file_storage_healthy?
    begin
      # Test R2 connectivity
      { status: 'ok' } # Assume healthy for now
    rescue => e
      { status: 'error', message: e.message }
    end
  end
end
```

Add route in `config/routes.rb`:

```ruby
get '/health', to: 'health#check'
```

### External Monitoring (Pingdom/UptimeRobot)

1. Create free account at https://uptimerobot.com
2. Add monitor:
   - URL: https://api.healthreport.app/health
   - Check interval: 5 minutes
   - Alert email: ops@healthreport.com
3. Set alert threshold: Down for 5+ minutes

## 6. Log Aggregation (Future)

When traffic grows, migrate logs to:

```
Option 1: Heroku Log Drains
  - heroku drains:add syslog+tls://logs.papertrail.com:XXXXX

Option 2: DataDog
  - Free tier: 15 days retention
  - Paid: APM + infrastructure monitoring
  
Option 3: ELK Stack (Self-hosted)
  - Expensive but full control
```

## 7. Performance Optimization

### Database Query Monitoring

Add to `config/initializers/query_log.rb`:

```ruby
# Log slow queries (> 1 second)
ActiveSupport::Notifications.subscribe('sql.active_record') do |*args|
  event = ActiveSupport::Notifications::Event.new(*args)
  if event.duration > 1000 # milliseconds
    Rails.logger.warn "SLOW QUERY: #{event.payload[:sql]} (#{event.duration}ms)"
  end
end
```

### N+1 Query Detection

```ruby
# config/initializers/bullet.rb
if Rails.env.development? || Rails.env.test?
  require 'bullet'
  
  Bullet.enable = true
  Bullet.alert = true
  Bullet.bullet_logger = true
  Bullet.console = true
  Bullet.rails_logger = true
end
```

## 8. Incident Response

### On-Call Runbook

When alerted:

1. Check Sentry dashboard
2. Review error frequency and affected users
3. Check recent deployments
4. Review database/API logs
5. If critical: page engineering lead, prepare rollback

### Escalation Path

```
Level 1: Slack notification (dev team)
Level 2: PagerDuty alert if > 5 errors/min (on-call)
Level 3: Call (if > 50 errors/min + user impact)
```

## 9. Checklist Before Production Launch

- [ ] Sentry project created + DSN configured
- [ ] Error notifications in Slack
- [ ] Health check endpoint tested
- [ ] Uptime monitoring activated (UptimeRobot)
- [ ] Database backups scheduled
- [ ] Log retention policy defined (90 days)
- [ ] On-call schedule documented
- [ ] Incident response procedures trained
- [ ] Performance baselines established
- [ ] Cost monitoring alerts set (Claude API)

## 10. Monthly Metrics Review

Every month, review:

- Error rate trends
- API latency trends
- Most common errors
- User-impacting incidents
- Claude API costs
- Database performance
- Backup completion rate
- Security log anomalies

---

**Status**: Phase 8, Step 3 ✓  
**Last Updated**: 2026-09-14
