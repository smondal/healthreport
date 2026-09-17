# RxAnalyze: Operational Runbook

Quick reference for common issues and how to resolve them.

## 1. API Server Down

### Symptoms
- Web app shows "Connection refused"
- Mobile app stuck on loading screen
- Sentry shows connection errors

### Diagnosis
```bash
# Check if Rails server is running
curl -v http://api.healthreport.app/api/v1/reports

# Check Render dashboard
# https://dashboard.render.com → Select app → View logs

# Check if database is responding
heroku pg:info

# Check if Puma process is running
ps aux | grep puma
```

### Resolution

**Option 1: Restart Server**
```bash
# On Render
heroku restart

# Or through Render dashboard
# Dashboard → App → Manual Deploy
```

**Option 2: Check Logs for Error**
```bash
heroku logs --tail

# Look for:
# - Database connection errors
# - Memory issues
# - Unhandled exceptions
```

**Option 3: Rollback if Recent Deploy Failed**
```bash
heroku releases
heroku rollback
```

**If Still Down:**
1. Check database status
2. Verify API keys (Claude, R2, Sentry)
3. Page engineering team

**Expected Recovery Time**: 5 minutes

---

## 2. Slow API Responses (p95 > 2s)

### Symptoms
- Web app feels sluggish
- Report upload takes forever
- Mobile app timing out

### Diagnosis
```bash
# Check New Relic or Sentry
# Look for slowest transactions

# Check database query performance
# In Rails console:
rails console
Report.includes(:user).where('created_at > ?', 24.hours.ago).explain

# Check background job queue depth
heroku run rails c
SolidQueue::Job.count
SolidQueue::Job.pending.count

# Check API latency distribution
Sentry → Performance → Transaction Details
```

### Root Causes & Fixes

**1. Slow Database Queries**
```ruby
# Add index for commonly filtered columns
add_index :reports, [:user_id, :created_at]
add_index :lab_results, [:report_id, :status]

# Or optimize query
Report.select(:id, :file_size)  # Don't load full object if not needed
```

**2. N+1 Queries**
```ruby
# Bad (N+1)
Report.all.each { |r| r.lab_results.count }

# Good (eager load)
Report.includes(:lab_results).each { |r| r.lab_results.count }
```

**3. Large File Uploads**
- Check upload chunk size
- Increase timeout in `config/puma.rb`:
```ruby
timeout 300  # 5 minutes
```

**4. AI Analysis Taking Too Long**
- Claude API is slow (1-10s typical)
- Check CLAUDE_API_KEY is valid
- Check Anthropic API status: https://status.anthropic.com

### Mitigation
- Increase Render dyno size (standard → standard-2X)
- Add read replicas for database
- Cache frequently accessed data

**Expected Recovery Time**: 15-30 minutes

---

## 3. Database Connection Errors

### Symptoms
```
ActiveRecord::ConnectionNotEstablished: could not connect to server
```

### Diagnosis
```bash
# Test database connectivity
heroku pg:info

# Check connection pool status
rails console
>> ActiveRecord::Base.connection_pool.stat
```

### Resolution

**Option 1: Reconnect**
```bash
rails console
>> ActiveRecord::Base.establish_connection
```

**Option 2: Scale Database**
If connection pool exhausted:
```bash
# Increase pool size in config/database.yml
pool: 25  # (default 5)

# Redeploy
git push heroku main
```

**Option 3: Kill Stuck Connections**
```bash
heroku pg:kill <pid>
heroku pg:killall
```

**Expected Recovery Time**: <1 minute

---

## 4. Out of Memory

### Symptoms
```
terminated by signal 9 (out of memory)
Puma crashed: exit code 137
```

### Diagnosis
```bash
# Check memory usage
heroku dyno:type

# View recent logs
heroku logs --lines 100

# Memory spike usually correlates with:
# - Large bulk import job
# - Memory leak in code
# - Too many background jobs queued
```

### Resolution

**Option 1: Scale Dyno**
```bash
heroku dyno:type standard-2X

# Cost: ~$50/month more
```

**Option 2: Optimize Code**
```ruby
# Don't load all records at once
Report.find_each { |r| process(r) }  # vs Report.all.each

# Stream large exports
def export_all_reports
  Report.find_each { |r| yield r }  # vs loading all in memory
end
```

**Option 3: Kill Background Jobs**
```bash
# Find jobs using memory
rails console
>> SolidQueue::Job.pending.count

# Kill slow jobs
heroku pg:kill <job_id>
```

**Expected Recovery Time**: 5-30 minutes

---

## 5. Report Processing Stuck

### Symptoms
- Report upload shows "processing" for 1+ hour
- User can't see analysis results

### Diagnosis
```bash
# Check job status
rails console
>> job = SolidQueue::Job.find_by(class_name: 'ReportUploadJob')
>> job.inspect

# Check if job is actually running or stuck
SolidQueue::Job.pending.where('created_at < ?', 1.hour.ago).count

# Check background worker logs
heroku logs --source scheduler --tail
```

### Resolution

**Option 1: Retry Job**
```ruby
rails console
>> Report.find(report_id).update(processing_status: 'pending')
>> ReportUploadJob.perform_later(report_id)
```

**Option 2: Check OCR Service**
```bash
# Tesseract might be slow or out of memory
# Check job logs for errors

# If stuck repeatedly:
# - Upgrade OCR service (AWS Textract)
# - Reduce PDF page size limit
```

**Option 3: Kill Stuck Job**
```bash
rails console
>> job = SolidQueue::Job.find(id)
>> job.destroy!
```

**Expected Recovery Time**: 2-5 minutes

---

## 6. Claude API Quota Exceeded

### Symptoms
```
Claude API: Rate limit exceeded
Cost spike (>$100/day)
```

### Diagnosis
```bash
# Check Claude API logs in Anthropic dashboard
# https://console.anthropic.com

# Count daily analyses
rails console
>> ReportAnalysis.where('created_at > ?', 1.day.ago).count

# Estimate cost
>> count * 0.001  # Approx $0.001 per analysis
```

### Resolution

**Option 1: Rate Limit Analysis**
```ruby
# config/initializers/claude_rate_limiter.rb
class ClaudeRateLimiter
  def self.can_analyze?(user)
    analyses_today = user.report_analyses.where('created_at > ?', 1.day.ago).count
    analyses_today < 10  # Max 10 analyses/user/day
  end
end
```

**Option 2: Cache Responses**
```ruby
# Don't re-analyze same PDF
analysis = ReportAnalysis.find_or_create_by(
  report: report,
  default: { status: 'pending' }
)
```

**Option 3: Increase Budget**
- Upgrade Claude API billing in Anthropic console
- Or switch to local Ollama for free analysis

**Expected Recovery Time**: 0 minutes (can toggle immediately)

---

## 7. Sentry Not Receiving Errors

### Symptoms
- Errors happening but Sentry is empty
- Alerts not triggering

### Diagnosis
```bash
# Check SENTRY_DSN is set
heroku config:get SENTRY_DSN

# Test Sentry connection
rails console
>> Sentry.capture_message("Test", level: 'info')
>> sleep(2)
# Check Sentry dashboard for message

# Check rate limiting
# Sentry free tier: 5k events/month
```

### Resolution

**Option 1: Verify DSN**
```bash
heroku config:set SENTRY_DSN="https://key@sentry.io/1234567"
git push heroku main
```

**Option 2: Increase Event Limit**
```bash
# If hitting free tier limit, upgrade plan
# https://sentry.io/pricing
```

**Option 3: Filter Events**
```ruby
# config/initializers/sentry.rb
Sentry.init do |config|
  config.before_send = lambda { |event, hint|
    # Only send 10% of normal events
    return nil if rand > 0.1 && event.level == 'info'
    event
  }
end
```

**Expected Recovery Time**: 1 minute

---

## 8. File Upload Failing (R2 Error)

### Symptoms
```
500 Error: Failed to upload file
R2 connection refused
```

### Diagnosis
```bash
# Check R2 credentials
heroku config | grep R2

# Test R2 connection
rails console
>> Aws::S3::Client.new(region: 'auto', ...)
```

### Resolution

**Option 1: Verify Credentials**
```bash
heroku config:set \
  R2_ENDPOINT="https://..." \
  R2_ACCESS_KEY_ID="..." \
  R2_SECRET_ACCESS_KEY="..."
```

**Option 2: Check R2 Bucket**
- Cloudflare dashboard → R2 → Bucket name
- Verify bucket exists and isn't full

**Option 3: Check Rate Limiting**
- R2 has rate limits (~1000 req/s)
- If exceeded, implement exponential backoff

**Expected Recovery Time**: <1 minute

---

## 9. Mobile App Crashes

### Symptoms
- App closes immediately on launch
- Stuck on splash screen

### Diagnosis
```bash
# Check Sentry for mobile crashes
# Sentry → Issues → Filter by "mobile"

# Get device logs
adb logcat | grep -i crash

# Check app version
# mobile/app.json → version
```

### Resolution

**Option 1: Rollback Version**
```bash
# In Google Play Console:
# Release → Releases → Select broken version → Rollback
```

**Option 2: Hot Reload (Expo)**
```bash
# Update app without new APK
eas update --platform android
```

**Option 3: Debug Locally**
```bash
npm run android
# In VS Code debugger, check:
# - API connectivity
# - Storage access
# - Permissions
```

**Expected Recovery Time**: 5 minutes

---

## 10. Email Not Sending

### Symptoms
- Password reset emails don't arrive
- No emails in user inboxes

### Diagnosis
```bash
# Check SendGrid logs
# https://app.sendgrid.com/email_activity

# Check credentials
heroku config:get SENDGRID_API_KEY

# Test email
rails console
>> require 'sendgrid-ruby'
>> mail = Mail.new(to: 'test@example.com', subject: 'Test')
>> sg = SendGrid::API.new(api_key: ENV['SENDGRID_API_KEY'])
>> response = sg.client.mail._('send').post(request_body: mail.to_json)
```

### Resolution

**Option 1: Verify API Key**
```bash
heroku config:set SENDGRID_API_KEY="SG.xxxx"
```

**Option 2: Check Email Validation**
- Some emails blocklisted by SendGrid
- Whitelist domain in SendGrid dashboard

**Option 3: Increase Limit**
- SendGrid free: 100 emails/day
- Upgrade if needed

**Expected Recovery Time**: <1 minute

---

## Quick Decision Tree

```
Is the API down?
├─ Yes → Check server status, restart Render dyno
└─ No → Continue

Are users seeing errors?
├─ Yes → Check Sentry, look for common pattern
└─ No → Continue

Is performance slow?
├─ Yes → Check database queries, scale dyno
└─ No → Likely working correctly

Is something stuck?
├─ Yes → Check background jobs, kill if needed
└─ No → Investigate further

```

---

## Escalation Path

**Level 1**: Developer on-call checks logs and Sentry
**Level 2**: If not resolved in 15 min, page engineering lead  
**Level 3**: If not resolved in 1 hour, create incident post-mortem

---

## Contact Information

- **Engineering Lead**: [name] @ slack
- **Ops On-Call**: [name] @ pagerduty
- **Escalation**: #ops-emergency @ slack

---

**Status**: Phase 8, Step 5 ✓  
**Last Updated**: 2026-09-14  
**Next Review**: 2026-10-14
