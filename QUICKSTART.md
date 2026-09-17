# RxAnalyze Quick Start Guide

## Prerequisites

- Ruby 3.3.4
- Node.js 25.2.1
- PostgreSQL 16 (local or Supabase)
- Git

## 1. Backend Setup (Rails API)

```bash
cd backend

# Install gems
bundle install

# Create environment file
cp ../ENV_EXAMPLE.txt .env.local

# Edit .env.local with your credentials:
# - DATABASE_URL (local postgres or Supabase)
# - CLAUDE_API_KEY (from Anthropic)
# - JWT_SECRET_KEY (generate with: rails secret)
# - ENCRYPTION_KEY (generate with: rails secret)

# Create and migrate database
rails db:create db:migrate

# Optional: seed demo user
rails db:seed:demo

# Run tests
bundle exec rspec

# Start server
rails server
# API running on http://localhost:3000
```

## 2. Web Frontend Setup (Next.js)

```bash
cd web

# Install dependencies
npm install

# Create environment file
cp ENV_EXAMPLE.txt .env.local

# Edit .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:3000

# Start development server
npm run dev
# Web running on http://localhost:3001
```

## 3. Mobile Setup (React Native/Expo)

```bash
cd mobile

# Install dependencies
npm install

# Create environment file
cp ENV_EXAMPLE.txt .env.local

# Edit .env.local:
# EXPO_PUBLIC_API_URL=http://localhost:3000

# Start Expo
npx expo start

# In Expo Go app, scan QR code to view app
# or press 'a' for Android emulator
# or press 'i' for iOS simulator
```

## 4. Run Everything Together

From root directory:

```bash
# This requires all node_modules to be installed
npm run dev

# or run individually in separate terminals:
# Terminal 1:
cd backend && rails server

# Terminal 2:
cd web && npm run dev

# Terminal 3:
cd mobile && npx expo start
```

## Test the Auth Flow

### 1. Create Account (Web)

```bash
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "email": "test@healthreport.test",
      "password": "password123",
      "password_confirmation": "password123",
      "name": "Test User"
    }
  }'
```

Response should include `token` and `refresh_token`.

### 2. Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "auth": {
      "email": "test@healthreport.test",
      "password": "password123"
    }
  }'
```

### 3. Get Profile (Authenticated)

```bash
curl -X GET http://localhost:3000/api/v1/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Environment Variables

### Backend (.env.local)

```
DATABASE_URL=postgresql://localhost/healthreport_dev
R2_ACCESS_KEY_ID=your_r2_key
R2_SECRET_ACCESS_KEY=your_r2_secret
R2_ENDPOINT=https://your-id.r2.cloudflarestorage.com
R2_BUCKET=healthreport-dev
CLAUDE_API_KEY=sk-your-key
SENDGRID_API_KEY=SG_your_key
SENTRY_DSN=https://your-sentry-dsn
JWT_SECRET_KEY=your-jwt-secret
RAILS_ENV=development
CORS_ORIGINS=localhost:3001,localhost:3002,localhost:19000
```

### Web (.env.local)

```
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SENTRY_DSN=https://your-sentry-dsn
```

### Mobile (.env.local)

```
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_SENTRY_DSN=https://your-sentry-dsn
```

## Generate Secrets

```bash
# In backend directory
rails secret  # Generate JWT_SECRET_KEY
rails secret  # Generate ENCRYPTION_KEY
```

## Database Setup (Supabase for Beta)

1. Create free Supabase project at https://supabase.com
2. Copy connection string as DATABASE_URL
3. Run `rails db:migrate`

## Testing

### Backend

```bash
cd backend
bundle exec rspec
bundle exec rubocop
bundle exec brakeman
```

### Web

```bash
cd web
npm run test
npm run lint
```

### Mobile

```bash
cd mobile
npm run test
npm run lint
```

## Troubleshooting

**"Couldn't find file 'config/master.key'"**
- This is expected. Rails will auto-generate it. The app doesn't use encrypted credentials yet.

**"Database connection refused"**
- Ensure PostgreSQL is running
- Verify DATABASE_URL in .env.local is correct
- For Supabase: use full connection URL from project settings

**"CORS error when calling API from web"**
- Verify CORS_ORIGINS includes `localhost:3001`
- Check backend is running on port 3000
- Verify NEXT_PUBLIC_API_URL is correct in web .env.local

**"Module not found errors"**
- Run `npm install` in the specific app directory
- Run `bundle install` in backend

## Next Steps

1. ✅ Complete Phase 1 setup above
2. ⏳ Create auth UI pages (login, signup, dashboard)
3. ⏳ Test auth flow end-to-end
4. ⏳ Implement protected routes
5. ⏳ Set up GitHub Actions CI/CD
6. ⏳ Deploy to staging (Render + Supabase + Vercel)

See [PHASE_1_SETUP.md](./PHASE_1_SETUP.md) for detailed checklist.

---

**Questions?** Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design details.
