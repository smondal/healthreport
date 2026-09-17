# CI/CD Pipeline Setup Guide

This project includes a complete CI/CD pipeline using GitHub Actions for automated testing, building, and deployment.

## Overview

The CI/CD pipeline consists of two main workflows:

### 1. **CI Pipeline** (`.github/workflows/ci.yml`)
Runs on every push to `main` or `dev` branches and on all pull requests.

**Jobs:**
- **Backend Tests**: Runs RSpec tests and Rubocop linting for Rails API
- **Web Tests**: Runs Next.js linting and tests
- **Mobile Build**: Checks Expo React Native app build
- **Code Quality**: Runs super-linter for all code files
- **Results**: Summarizes the CI status

**Triggers:**
- Push to `main` or `dev` branches
- Pull requests to `main` or `dev`

### 2. **Deploy Pipeline** (`.github/workflows/deploy.yml`)
Builds Docker images and deploys to staging/production environments.

**Jobs:**
- **Build**: Creates Docker images for backend and web services
- **Deploy to Staging**: Automatically deploys on push to `dev`
- **Deploy to Production**: Requires manual approval on push to `main`
- **Notify**: Sends deployment notifications

## Setup Instructions

### 1. Configure GitHub Secrets

Add the following secrets to your GitHub repository settings:

**For Staging Environment:**
```
RENDER_DEPLOY_HOOK_STAGING_BACKEND  - Render deploy hook URL for backend
RENDER_DEPLOY_HOOK_STAGING_WEB      - Render deploy hook URL for web
```

**For Production Environment:**
```
RENDER_DEPLOY_HOOK_PRODUCTION_BACKEND  - Render deploy hook URL for backend
RENDER_DEPLOY_HOOK_PRODUCTION_WEB      - Render deploy hook URL for web
```

### 2. Get Render Deploy Hooks

For each service on Render:
1. Go to your Render dashboard
2. Select your service
3. Go to **Settings** → **Deploy Hook**
4. Copy the hook URL
5. Add to GitHub Secrets

### 3. Configure Environments (Optional)

Create GitHub Environments for better deployment control:

1. Go to **Settings** → **Environments**
2. Create `staging` environment
3. Create `production` environment (with required reviewers if needed)

## Local Development with Docker

### Using Docker Compose

**Development setup:**
```bash
# Start all services with live reloading
docker-compose -f docker-compose.dev.yml up

# Services will be available at:
# - Backend API: http://localhost:3000
# - Frontend: http://localhost:3001
# - Database: localhost:5432
```

**Production-like setup:**
```bash
docker-compose up
```

### Manual Service Setup

**Database:**
```bash
docker run --name healthreport_db \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine
```

**Backend:**
```bash
cd backend
bundle install
bundle exec rails db:create db:migrate
bundle exec rails server
```

**Frontend:**
```bash
cd web
npm install
npm run dev
```

## CI/CD Pipeline Flow

```
┌─────────────────┐
│  Push to GitHub │
└────────┬────────┘
         │
         ├─────────────────────────┐
         │                         │
    ┌────▼─────┐          ┌───────▼────┐
    │ CI Tests │          │   Deploy   │
    └────┬─────┘          └───────┬────┘
         │                         │
    ┌────▼──────────────────────┐ │
    │ Run All Test Suites       │ │
    │ - Backend (RSpec)         │ │
    │ - Web (Jest/Vitest)       │ │
    │ - Mobile (Expo)           │ │
    │ - Code Quality (Linter)   │ │
    └────┬─────────────────────┬┘ │
         │ Branch: dev          │ Branch: main
         │                      │
    ┌────▼──────────────┐  ┌───▼──────────────┐
    │ Deploy to Staging │  │ Await Approval   │
    │ (Auto)            │  │ for Production   │
    │                   │  │                  │
    │ - Build Docker    │  │ - Build Docker   │
    │   Images          │  │   Images         │
    │ - Push to Registry│  │ - Push to Registry
    │ - Trigger Render  │  │ - Wait for OK    │
    │   Deploy Hooks    │  │ - Trigger Render │
    └───────────────────┘  │   Deploy Hooks   │
                           └──────────────────┘
```

## Monitoring & Debugging

### View Workflow Runs

1. Go to GitHub repo → **Actions** tab
2. Select a workflow run to see details
3. Click on a job to see logs

### Common Issues & Solutions

**Issue: Tests failing**
- Check the CI logs in GitHub Actions
- Run locally: `npm test` (web) or `bundle exec rspec` (backend)
- See Testing section for known issues

**Issue: Docker image build fails**
- Verify Dockerfile is correct
- Check build logs in GitHub Actions
- Ensure all required environment variables are set

**Issue: Deployment not triggering**
- Verify deploy hook URLs are correct in GitHub Secrets
- Check deployment logs in Render dashboard
- Ensure deployment webhooks are enabled

## Testing Strategy

### Backend (Rails)
```bash
cd backend
bundle exec rspec                    # Run all tests
bundle exec rspec spec/path/file     # Run specific test
bundle exec rubocop                  # Linting
```

### Web (Next.js)
```bash
cd web
npm test                    # Run tests
npm run eslint              # Linting
npm run build              # Build check
```

### Mobile (Expo)
```bash
cd mobile
npm run lint               # Linting
npx expo prebuild         # Build check
```

## Deployment Strategies

### Staging Deployment
- **Triggered By**: Push to `dev` branch
- **Frequency**: Automatic
- **Use Case**: Test latest changes in production-like environment

### Production Deployment
- **Triggered By**: Push to `main` branch
- **Approval**: Manual (in GitHub)
- **Frequency**: On demand after approval
- **Use Case**: Production release

## Continuous Improvement

### Adding New Tests
1. Add test files to appropriate directory
2. Update CI workflow if new test runner is needed
3. Commit and push to trigger CI

### Updating Dependencies
1. Update package.json or Gemfile
2. CI will automatically test new versions
3. Fix any compatibility issues before merging

### Monitoring Performance
- Track CI run times in GitHub Actions
- Optimize slow tests
- Cache dependencies in workflows

## Useful Commands

```bash
# Validate workflow syntax (requires GitHub CLI)
gh workflow view .github/workflows/ci.yml

# Manually trigger workflow
gh workflow run ci.yml

# View recent workflow runs
gh run list

# Check workflow status
gh run view <run-id>
```

## Next Steps

1. ✅ CI/CD pipeline is configured
2. 📝 Add GitHub repository secrets
3. 🚀 Create Render deployment environments
4. 📊 Monitor first CI run in GitHub Actions
5. 🔍 Review test coverage and optimize
6. 📈 Set up alerts for failed deployments

## Support

For issues or questions:
- Check GitHub Actions logs
- Review workflow files in `.github/workflows/`
- Consult Render documentation for deployment issues
- Run tests locally to reproduce issues
