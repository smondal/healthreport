# Render Deployment Guide

This guide walks through deploying RxAnalyze to Render.com for staging and production environments.

## Prerequisites

- Render account (free tier available at render.com)
- GitHub repository connected to Render
- Database credentials

## Step 1: Create Backend Service on Render

### 1.1 Create Web Service for Backend

1. Go to [render.com/dashboard](https://render.com/dashboard)
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `healthreport-backend-staging`
   - **Region**: Choose closest to users
   - **Branch**: `dev` (for staging)
   - **Runtime**: Ruby
   - **Build Command**: 
     ```bash
     bundle install --without development test
     bundle exec rails db:migrate
     ```
   - **Start Command**: 
     ```bash
     bundle exec puma -t 5:5 -p 3000 -e production
     ```
   - **Plan**: Starter or Professional (based on needs)

### 1.2 Configure Environment Variables

In the service settings, add:

**Essential:**
```
DATABASE_URL=<PostgreSQL connection URL>
RAILS_ENV=production
RAILS_LOG_TO_STDOUT=true
JWT_SECRET_KEY=<generate-secure-random-key>
RAILS_MASTER_KEY=<from Rails credentials>
```

**Optional API Keys:**
```
CLAUDE_API_KEY=<your key>
ANTHROPIC_API_KEY=<your key>
OPENAI_API_KEY=<your key>
```

### 1.3 Create PostgreSQL Database (if needed)

1. In Render dashboard, click **New +** → **PostgreSQL**
2. Configure:
   - **Name**: `healthreport-db-staging`
   - **Database**: `healthreport_prod`
   - **Plan**: Starter ($7/month)
   - **Region**: Same as web service

3. Copy the connection string and add as `DATABASE_URL` to backend service

## Step 2: Create Frontend Service on Render

### 2.1 Create Web Service for Frontend

1. Click **New +** → **Web Service**
2. Connect your GitHub repository
3. Configure:
   - **Name**: `healthreport-web-staging`
   - **Branch**: `dev` (for staging)
   - **Runtime**: Node
   - **Build Command**: 
     ```bash
     npm ci && npm run build
     ```
   - **Start Command**: 
     ```bash
     npm start
     ```
   - **Plan**: Starter or Professional

### 2.2 Configure Environment Variables

Add to web service:

```
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://healthreport-backend-staging.onrender.com
```

## Step 3: Configure Deploy Hooks (for CI/CD)

Deploy hooks trigger automatic deployments from GitHub Actions.

### 3.1 Get Deploy Hook URLs

For each service:

1. Go to service settings
2. Scroll to **Deploy Hook** section
3. Create a deploy hook (if not exists)
4. Copy the webhook URL

### 3.2 Add to GitHub Secrets

In your GitHub repository:

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Add new secrets:

**For Staging:**
```
RENDER_DEPLOY_HOOK_STAGING_BACKEND = https://api.render.com/deploy/srv-xxxxx?key=xxxxx
RENDER_DEPLOY_HOOK_STAGING_WEB = https://api.render.com/deploy/srv-xxxxx?key=xxxxx
```

**For Production:**
```
RENDER_DEPLOY_HOOK_PRODUCTION_BACKEND = https://api.render.com/deploy/srv-xxxxx?key=xxxxx
RENDER_DEPLOY_HOOK_PRODUCTION_WEB = https://api.render.com/deploy/srv-xxxxx?key=xxxxx
```

## Step 4: Production Setup

### 4.1 Create Production Services (Optional)

Repeat Steps 1-2 but for `main` branch:
- `healthreport-backend-production`
- `healthreport-web-production`
- `healthreport-db-production` (separate database)

### 4.2 Database Backup Strategy

For production database:

1. Enable automated backups in Render PostgreSQL settings
2. Configure backup retention (7+ days recommended)
3. Export backups to external storage

## Step 5: Domain Configuration

### 5.1 Connect Custom Domain (Optional)

For backend:
1. Go to service → **Settings**
2. Under **Render Domain**, add custom domain
3. Update DNS records to point to Render

For frontend:
1. Same process as backend
2. Use primary domain (e.g., rxanalyze.app)

### 5.2 SSL/TLS

Render automatically provides free SSL certificates.

## Step 6: Monitor Deployments

### 6.1 Deployment Logs

1. Go to service in Render dashboard
2. Click **Logs** to view deployment progress
3. Check for build/runtime errors

### 6.2 Health Checks

Services have automatic health checks:
- Backend: `/up` endpoint
- Frontend: `/` endpoint (Next.js)

If health checks fail, service won't start.

## Step 7: Database Migrations

### 7.1 Run Migrations

Migrations run automatically on every deploy via build command:
```bash
bundle exec rails db:migrate
```

### 7.2 Seed Database (First Time)

Run manually after first deployment:

1. Connect to service shell (if Render allows)
2. Or run via Render's service shell:
   ```bash
   bundle exec rails db:seed
   ```

## Step 8: Environment-Specific Deployments

### Staging Deployments (Automatic)

**Trigger:** Push to `dev` branch

```
git push origin dev
↓
GitHub CI/CD runs tests
↓
If tests pass, triggers Render deploy hooks
↓
Staging services automatically deploy
```

### Production Deployments (Manual Approval)

**Trigger:** Push to `main` branch requires approval

```
git push origin main
↓
GitHub CI/CD runs tests
↓
If tests pass, waits for manual approval
↓
On approval, triggers Render deploy hooks
↓
Production services deploy
```

## Monitoring & Alerts

### 7.1 Set Up Alerts (Premium Feature)

- Email notifications on deployment failures
- Uptime monitoring alerts
- Performance metrics

### 7.2 Custom Metrics

Monitor in Render dashboard:
- CPU usage
- Memory usage
- Disk usage
- Request count
- Error rate

## Troubleshooting

### Service Won't Start

**Check:**
1. View logs in Render dashboard
2. Verify environment variables are set
3. Check database connection string
4. Ensure build command succeeds

**Common Issues:**
- Database not migrated: Run migrations manually
- Missing env vars: Double-check in Render settings
- Port not exposed: Ensure service listens on PORT env var

### Deployments Failing

**Check:**
1. GitHub Actions workflow logs
2. Render deployment logs
3. Service health check endpoint

**Common Issues:**
- Build command failed: Check dependencies
- Health check failing: Service not listening on correct port
- Deploy hook URL invalid: Regenerate in Render

### Database Issues

**Check:**
1. Connection string format is correct
2. Database exists and is accessible
3. Migrations have run

**Common Issues:**
- Connection timeout: Network/firewall issue
- Authentication failed: Wrong credentials
- Migration errors: Database schema mismatch

## Cost Estimation

### Starter Plan (Recommended for Development)

| Service | Cost/Month | Notes |
|---------|-----------|-------|
| Backend Web Service | $7 | Includes 750 hours/month |
| Frontend Web Service | $7 | Includes 750 hours/month |
| PostgreSQL Database | $7 | 100MB storage |
| **Total** | **$21/month** | Covers dev/staging |

### Production Plan

| Service | Cost/Month | Notes |
|---------|-----------|-------|
| Backend Web Service | $15-25 | Standard/Professional |
| Frontend Web Service | $15-25 | Standard/Professional |
| PostgreSQL Database | $15+ | 500MB+ storage |
| **Total** | **$45-65/month** | Recommended for production |

## Scaling Configuration

### Auto-Scaling Settings

In each service's **Settings** → **Scaling**:

```yaml
Min Instances: 1
Max Instances: 3
Target CPU: 70%
Target Memory: 70%
```

Services automatically scale up when reaching targets.

## Secrets Management

### Security Best Practices

1. Never commit secrets to GitHub
2. Use GitHub Secrets for CI/CD
3. Use Render environment variables for services
4. Rotate secrets periodically
5. Use separate credentials for staging/production

### Creating Secure Keys

Generate secure random strings:
```bash
# For JWT_SECRET_KEY
openssl rand -base64 32

# For RAILS_MASTER_KEY (Rails)
bin/rails secret
```

## Next Steps

1. ✅ Create Render account
2. ✅ Deploy backend service
3. ✅ Deploy frontend service
4. ✅ Configure deploy hooks in GitHub Secrets
5. ✅ Test staging deployment
6. ✅ (Optional) Set up production
7. ✅ Monitor deployments

## Useful Links

- [Render Dashboard](https://render.com/dashboard)
- [Render Ruby Deployment Docs](https://render.com/docs/deploy-ruby-on-rails)
- [Render Node.js Deployment Docs](https://render.com/docs/deploy-node-express)
- [Render PostgreSQL Docs](https://render.com/docs/databases)
- [GitHub Actions Secrets](https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions)

## Support

- Render Support: support@render.com
- GitHub Actions: See workflow logs in Actions tab
- Check service logs in Render dashboard for runtime errors
