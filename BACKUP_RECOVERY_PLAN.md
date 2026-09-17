# RxAnalyze: Backup & Disaster Recovery Plan

## Executive Summary

This document outlines procedures to ensure data durability, quick recovery from failures, and compliance with data protection regulations.

**Recovery Targets:**
- **RTO (Recovery Time Objective)**: 1 hour
- **RPO (Recovery Point Objective)**: 24 hours (for free tier), <1 hour (for paid tier)

## 1. Database Backups

### Supabase (PostgreSQL)

**Beta Phase (Free Tier):**
- Daily automated backups (7-day retention)
- Point-in-time recovery available
- Backups stored in Supabase secure storage

**Configuration:**
No action needed—Supabase handles automatically.

**Before Paid Upgrade:**
1. Enable point-in-time recovery (free)
2. Manual export weekly to local storage:

```bash
# Export database
pg_dump postgresql://user:password@db.supabase.co/postgres > backup.sql

# Compress
gzip backup.sql

# Upload to safe location (Cloudflare R2, S3, or personal Google Drive)
```

### Production Phase (Heroku Postgres)

**Automated Backups:**

```bash
# Enable automated backups
heroku addons:create heroku-postgresql:standard-0

# Manual backup
heroku pg:backups:capture
heroku pg:backups:download

# Restore from backup
heroku pg:backups:restore

# Automated backup schedule
# Heroku automatically backs up daily with 30-day retention
```

**Replication for Disaster Recovery:**

```ruby
# config/initializers/replication.rb (future)
# When traffic justifies it:
# - Enable read replicas in different geographic regions
# - Implement automatic failover
# - Test recovery procedures quarterly
```

## 2. File Storage Backups

### Cloudflare R2 (Beta Phase)

R2 has built-in redundancy but we should backup critical files:

```bash
# Sync R2 to local backup weekly
rclone sync r2:healthreport-beta ./backups/r2-$(date +%Y%m%d)

# Or sync to AWS S3
aws s3 sync s3://healthreport-dev ./backups/s3-$(date +%Y%m%d)
```

### Production Phase (AWS S3)

S3 has built-in redundancy (3 replicas across availability zones).

**Enable versioning:**
```bash
aws s3api put-bucket-versioning \
  --bucket healthreport-reports \
  --versioning-configuration Status=Enabled
```

**Enable MFA delete (prevents accidental deletion):**
```bash
# Requires root credentials
aws s3api put-bucket-versioning \
  --bucket healthreport-reports \
  --versioning-configuration Status=Enabled,MFADelete=Enabled
```

**Lifecycle policy (archive old files):**
```json
{
  "Rules": [
    {
      "Id": "ArchiveOldReports",
      "Status": "Enabled",
      "Prefix": "medical-reports/",
      "Transitions": [
        {
          "Days": 90,
          "StorageClass": "GLACIER"
        }
      ]
    }
  ]
}
```

## 3. Application Code Backups

### GitHub (Version Control)

GitHub automatically backs up all code:

```bash
# Ensure all code is committed and pushed
git status  # Should show "working tree clean"
git push origin main

# Tag releases
git tag -a v1.0.0 -m "Production release"
git push origin v1.0.0
```

### Local Mirror (Extra Safety)

```bash
# Create local mirror backup
git clone --mirror https://github.com/user/healthreport.git healthreport.git
```

## 4. Configuration & Secrets Backups

### .env Files (DO NOT commit to git!)

Store separately in secure location:

```bash
# Store encrypted in LastPass, 1Password, or Vault
# OR store in password manager with clear documentation

# For team sharing:
# 1. Use Heroku Config Vars (automatic backup)
# 2. Use AWS Systems Manager Parameter Store
# 3. Use Vault (self-hosted) or HashiCorp Vault
```

### Environment Variable Checklist

```
REQUIRED FOR RECOVERY:
- DATABASE_URL (Heroku stores automatically)
- R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
- CLAUDE_API_KEY
- SENTRY_DSN
- JWT_SECRET_KEY
- SENDGRID_API_KEY
- STRIPE_SECRET_KEY (if applicable)
- SLACK_WEBHOOK_URL (if applicable)
```

## 5. Disaster Recovery Procedures

### Scenario 1: Database Corruption

**Steps:**
1. Stop application (prevent further writes)
2. Identify last known good backup
3. Restore database from backup:
   ```bash
   heroku pg:backups:restore b001 DATABASE
   ```
4. Verify data integrity
5. Restart application
6. Check Sentry for errors
7. Notify users if >1 hour downtime

**Time**: ~30 minutes
**Data Loss**: <24 hours

### Scenario 2: File Storage Loss

**Steps:**
1. Restore from S3 backup
2. If no backup exists:
   - Users can re-upload reports
   - Processed analyses can be regenerated from PDFs
3. Notify affected users

**Time**: <1 hour
**Data Loss**: 0 (re-uploadable)

### Scenario 3: Application Crash

**Steps:**
1. Check deployment status
2. Roll back to previous working version:
   ```bash
   heroku releases
   heroku rollback
   ```
3. Monitor Sentry for errors
4. Investigate root cause
5. Deploy fix

**Time**: <5 minutes
**Data Loss**: 0

### Scenario 4: Security Breach

**Steps:**
1. Isolate affected systems
2. Revoke compromised API keys
3. Force password reset for all users
4. Review audit logs
5. Restore from clean backup if needed
6. Deploy security fix
7. Notify affected users

**Time**: <2 hours
**Data Loss**: Depends on scope

## 6. Recovery Testing Schedule

**Monthly:**
- Test database backup/restore procedure
- Verify file storage backups are accessible

**Quarterly:**
- Full disaster recovery simulation
- Test application rollback procedure
- Verify runbook accuracy

**Annually:**
- Security audit
- Review and update recovery procedures

## 7. Backup Verification Checklist

### Weekly Check
- [ ] Database backups completed
- [ ] No backup errors in logs
- [ ] Backup size reasonable (not 0 bytes)

### Monthly Check
- [ ] Test restore procedure
- [ ] Verify backup integrity
- [ ] Review backup logs

### Quarterly Check
- [ ] Full end-to-end recovery test
- [ ] Verify recovery time < 1 hour
- [ ] Document lessons learned

## 8. Documentation Required

Before production launch:

```
/docs/RUNBOOK.md          ← Operational procedures
/docs/INCIDENT_RESPONSE.md ← How to handle incidents
/docs/FAILOVER_PLAN.md    ← Automatic failover procedures
```

## 9. Cost Estimation (Production)

| Service | Tier | Cost | Notes |
|---------|------|------|-------|
| Database Backups | Heroku | Included | Daily 30-day retention |
| File Backups | AWS S3 | $0-5 | Minimal for medical PDFs |
| Backup Monitoring | Custom | $0 | Manual checks sufficient |
| **Total** | | **$0-5/month** | Free with Heroku Postgres |

## 10. Incident Communication Plan

### User-Impacting Outage

**Timeline:**
- **T+5 min**: Post to status page
- **T+15 min**: Send email to affected users
- **T+30 min**: Slack update to team
- **T+1h**: Root cause analysis posted

**Template Message:**
```
Subject: RxAnalyze Maintenance - Expected [Duration]

We're experiencing technical difficulties with RxAnalyze.
Our team is actively working on resolution.

What you can do:
- Check status.healthreport.app for updates
- Try again in 15 minutes

We apologize for the inconvenience.

— RxAnalyze Engineering
```

### Post-Incident Review

24 hours after resolution:

1. What happened?
2. Why did it happen?
3. How do we prevent it?
4. What did we learn?

Document in `/docs/INCIDENTS/YYYY-MM-DD.md`

## 11. SLA (Service Level Agreement)

**Planned Maintenance:**
- Scheduled during low-traffic hours (2-4 AM UTC)
- 7-day advance notice
- Max 4 hours/month

**Unplanned Downtime:**
- <99.5% uptime monthly is a failure
- <99.9% is the goal

**Uptime Calculation:**
```
(Total Minutes - Downtime Minutes) / Total Minutes = Uptime %

Example:
(43,200 - 21) / 43,200 = 99.95% uptime
```

## Checklist Before Production

- [ ] Database backups tested and verified
- [ ] File storage backups scheduled
- [ ] Disaster recovery plan documented
- [ ] Team trained on recovery procedures
- [ ] Status page configured
- [ ] Incident communication templates prepared
- [ ] Backup monitoring dashboard created
- [ ] RTO/RPO targets documented
- [ ] Quarterly testing schedule established

---

**Status**: Phase 8, Step 4 ✓  
**Last Updated**: 2026-09-14
