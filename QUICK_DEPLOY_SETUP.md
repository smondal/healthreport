# Quick Render Deployment Setup (10 minutes)

Fast track to get your app deployed on Render.

## 1. Create Render Account (2 min)

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Connect your GitHub repository

## 2. Create PostgreSQL Database (2 min)

1. Dashboard → **New +** → **PostgreSQL**
2. Configuration:
   - **Name**: `healthreport-db`
   - **Database**: `healthreport_prod`
3. **Create Database**
4. Copy connection string (you'll need this)

## 3. Deploy Backend (3 min)

1. Dashboard → **New +** → **Web Service**
2. Select GitHub repository
3. Configuration:
   ```
   Name: healthreport-backend
   Branch: main
   Runtime: Ruby
   Build Command: bundle install --without development test && bundle exec rails db:migrate
   Start Command: bundle exec puma -t 5:5 -p 3000 -e production
   Plan: Starter
   ```
4. Click **Create Web Service**
5. Wait for build to complete (5-10 min)

## 4. Configure Backend Environment Variables (2 min)

In Render service settings, add these environment variables:

```
DATABASE_URL = [paste from step 2]
RAILS_ENV = production
RAILS_LOG_TO_STDOUT = true
JWT_SECRET_KEY = [run: openssl rand -base64 32]
```

Optionally add:
```
CLAUDE_API_KEY = [your key]
ANTHROPIC_API_KEY = [your key]
```

## 5. Deploy Frontend (2 min)

1. Dashboard → **New +** → **Web Service**
2. Select GitHub repository
3. Configuration:
   ```
   Name: healthreport-web
   Branch: main
   Runtime: Node
   Build Command: npm ci && npm run build
   Start Command: npm start
   Plan: Starter
   ```
4. Click **Create Web Service**

## 6. Configure Frontend Environment Variables (1 min)

Add to web service:
```
NODE_ENV = production
NEXT_PUBLIC_API_URL = https://healthreport-backend.onrender.com
```

## 7. Get Deploy Hook URLs (1 min)

For both services, in settings:
1. Find **Deploy Hook** section
2. Create one if needed
3. Copy the webhook URL

Store these for next step.

## 8. Add GitHub Secrets (2 min)

In GitHub repository settings:
1. **Settings** → **Secrets and variables** → **Actions**
2. Add new secrets:

```
RENDER_DEPLOY_HOOK_STAGING_BACKEND = [backend webhook URL]
RENDER_DEPLOY_HOOK_STAGING_WEB = [web webhook URL]
```

For production (optional):
```
RENDER_DEPLOY_HOOK_PRODUCTION_BACKEND = [same URLs]
RENDER_DEPLOY_HOOK_PRODUCTION_WEB = [same URLs]
```

## 9. Test Deployment

Push to your `dev` branch:
```bash
git push origin dev
```

Watch in:
1. **GitHub**: Actions tab shows CI running
2. **Render**: Dashboard shows services deploying

## That's It! 🎉

Services should be live at:
- Backend: `https://healthreport-backend.onrender.com`
- Frontend: `https://healthreport-web.onrender.com`

## Verify It Works

```bash
# Test backend
curl https://healthreport-backend.onrender.com/up

# Test frontend
curl https://healthreport-web.onrender.com/
```

## Troubleshooting

**Service won't start?**
- Check Render logs in dashboard
- Verify environment variables are set
- Ensure database connection string is correct

**Deploy hook not working?**
- Re-generate webhook URL in Render
- Update GitHub Secrets with new URL
- Check that secret names match workflow file

**Database connection error?**
- Copy exact connection string from Render
- Include full format: `postgresql://user:pass@host:port/db`
- Don't add extra quotes or spaces

## Next Steps

- Read [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md) for detailed guide
- Read [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) before each deploy
- Set up custom domains (optional)
- Configure monitoring and alerts (optional)
- Implement backup strategy (recommended)

## Quick Links

- [Render Dashboard](https://render.com/dashboard)
- [Render Docs](https://render.com/docs)
- [GitHub Actions Workflow](./.github/workflows/ci.yml)
- [CI/CD Setup Guide](./CI_CD_SETUP.md)
