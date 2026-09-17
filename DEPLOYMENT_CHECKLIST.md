# Deployment Checklist

Use this checklist to ensure smooth deployments to staging and production.

## Pre-Deployment (Before pushing code)

- [ ] All tests passing locally
  ```bash
  cd backend && bundle exec rspec
  cd web && npm test
  ```

- [ ] Code linting passes
  ```bash
  cd backend && bundle exec rubocop
  cd web && npm run eslint
  ```

- [ ] Build succeeds locally
  ```bash
  cd backend && bundle exec rails assets:precompile
  cd web && npm run build
  ```

- [ ] Database migrations created (if schema changed)
  ```bash
  cd backend && bundle exec rails db:migrate --dry-run
  ```

- [ ] Environment variables documented
  - Added to `.env.example`
  - Added to Render configuration
  - Not committed to git

- [ ] Version bumped (optional but recommended)
  - Update `VERSION` in code or `package.json`

## GitHub Push (Staging)

**For staging deployment** (to `dev` branch):

```bash
git checkout dev
git merge <your-feature-branch>
git push origin dev
```

This triggers:
1. GitHub Actions CI tests
2. Render automatic deployment (if tests pass)

- [ ] GitHub Actions workflow started
  - Check **Actions** tab in GitHub
  - All jobs should pass (may allow some warnings)

- [ ] Render deployment triggered
  - Check Render dashboard for service
  - Watch build logs for errors
  - Deployment usually takes 5-10 minutes

- [ ] Service is healthy
  - Check health check status in Render
  - Service URL is accessible
  - API responds to health check endpoint

- [ ] Staging environment working
  ```bash
  # Test backend
  curl https://healthreport-backend-staging.onrender.com/up
  
  # Test frontend
  curl https://healthreport-web-staging.onrender.com/
  ```

- [ ] Database migrated correctly
  - Check Render logs for migration output
  - Connect to database to verify schema

## GitHub Push (Production)

**For production deployment** (to `main` branch):

```bash
git checkout main
git merge dev
git push origin main
```

This triggers:
1. GitHub Actions CI tests
2. GitHub waits for manual approval
3. On approval, Render deployment begins

### Approval Process

- [ ] All GitHub Actions tests passed
  - Check **Actions** tab
  - Review test results
  - Address any failures

- [ ] Code review completed
  - Create pull request if needed
  - Get team approval
  - Merge to main only after approval

- [ ] Render deployment approved
  - GitHub Actions shows approval prompt
  - Team lead/DevOps approves in GitHub
  - Deployment automatically triggered

### Deployment Monitoring

- [ ] Render deployment started
  - Watch build logs
  - Monitor service startup
  - Verify no errors during build/start

- [ ] Production services healthy
  ```bash
  # Test backend
  curl https://healthreport-backend.onrender.com/up
  
  # Test frontend
  curl https://healthreport-web.onrender.com/
  ```

- [ ] Database migrated
  - Check production database schema
  - Verify data integrity if schema changed

- [ ] API functioning
  - Test key endpoints:
    - Health check: `/api/v1/health` or `/up`
    - Auth: `POST /api/v1/auth/login`
    - Core features working as expected

- [ ] Frontend accessible
  - Homepage loads
  - API communication working
  - No console errors

## Post-Deployment

### Immediate (After deployment completes)

- [ ] Services are healthy
  - No service errors in logs
  - Response times reasonable
  - Database connected

- [ ] User-facing features work
  - Test critical user flows
  - Check for UI issues
  - Verify API responses

- [ ] Monitoring alerts set
  - Check Render alerts enabled
  - GitHub notifications working
  - Error tracking (Sentry) enabled

### Within 1 Hour

- [ ] Monitor error logs
  - Check for any 500 errors
  - Look for migration issues
  - Verify no data corruption

- [ ] Performance checks
  - Monitor CPU/Memory usage
  - Check request latency
  - Verify database performance

- [ ] Test critical paths
  - User registration
  - Report upload
  - API queries
  - Health calculations

### Within 1 Day

- [ ] Full smoke testing
  - Test all major features
  - Check edge cases
  - Verify integrations

- [ ] User communication
  - Notify stakeholders of deployment
  - Announce new features if applicable
  - Share status updates

## Rollback Procedure (If issues detected)

If deployment causes critical issues:

### Immediate Actions

- [ ] Identify the problem
  - Check Render logs
  - Check error tracking
  - Check user reports

- [ ] Notify team
  - Post status update
  - Escalate if critical
  - Prepare rollback

### Rollback Steps

**Option 1: Revert to previous deploy**
```bash
# In Render dashboard:
# 1. Go to service
# 2. Click "Deployments"
# 3. Select previous successful deployment
# 4. Click "Deploy"
```

**Option 2: Revert git and push**
```bash
git revert HEAD
git push origin main  # or dev for staging
# Requires manual approval for production
```

- [ ] Previous version re-deployed
- [ ] Services are healthy
- [ ] Critical features working
- [ ] Alerts cleared

### Post-Rollback

- [ ] Identify root cause
  - Review deployment changes
  - Check logs and errors
  - Fix issues locally

- [ ] Fix and re-test
  - Make necessary changes
  - Run full test suite
  - Get approval

- [ ] Redeploy
  - Push fix to branch
  - Go through normal deployment process

## Deployment Frequency

### Recommended Schedule

- **Staging**: Multiple times per day (on `dev` pushes)
- **Production**: Once per day or on-demand after approval

### Change Log

Document each deployment:

```markdown
## Deployment Log

### [2026-09-18] Production Deployment
- Version: 1.2.0
- Services: backend, web
- Changes: [list major changes]
- Deployed by: [name]
- Status: ✅ Success
```

## Troubleshooting Quick Reference

### Service won't start
```bash
# Check logs in Render dashboard
# Common causes:
# - Missing environment variable
# - Database connection failed
# - Port already in use
```

### Build failures
```bash
# Check build log for specific error
# Common causes:
# - Dependency installation failed
# - Build command syntax error
# - Missing required file
```

### Database issues
```bash
# Verify connection string
# Check database exists
# Run migrations manually if needed
```

### Deployment won't trigger
```bash
# Verify deploy hook URLs in GitHub Secrets
# Check that branch matches service configuration
# Ensure tests are passing in GitHub Actions
```

## Emergency Contacts

- **Render Support**: support@render.com
- **GitHub Status**: status.github.com
- **Team Lead**: [contact info]
- **DevOps**: [contact info]

## Useful Commands

```bash
# View recent commits
git log --oneline -10

# Check diff before push
git diff origin/main

# Test database migrations locally
cd backend && RAILS_ENV=test bundle exec rails db:migrate

# Generate secure key
openssl rand -base64 32

# Check environment variables
env | grep RAILS_
```

## After Successful Production Deployment

- [ ] Announce in team channels
- [ ] Update documentation if needed
- [ ] Collect user feedback
- [ ] Monitor metrics for 24 hours
- [ ] Archive deployment notes
