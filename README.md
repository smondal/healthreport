# RxAnalyze

AI-powered medical report understanding and health guidance platform for India.

## Overview

RxAnalyze helps users understand their medical reports, receive personalized health guidance, discover specialists, and track health trends over time.

**Important Disclaimer:** This is an AI-powered assistant tool and does NOT replace professional medical diagnosis or advice. Always consult qualified healthcare professionals for medical decisions.

## Project Structure

```
healthreport/
├── backend/          # Rails 8.1 API
├── web/              # Next.js web application
├── mobile/           # React Native (Expo) mobile app
├── docs/             # Documentation
├── ARCHITECTURE.md   # System design specification
└── README.md         # This file
```

## Quick Start

### Prerequisites

- Ruby 3.3.4
- Node.js 25.2.1
- PostgreSQL 16 (for local development)
- Git

### Setup

#### 1. Backend (Rails API)

```bash
cd backend
bundle install
rails db:create db:migrate
rails server  # Runs on http://localhost:3000
```

#### 2. Web (Next.js)

```bash
cd web
npm install
npm run dev  # Runs on http://localhost:3001
```

#### 3. Mobile (React Native)

```bash
cd mobile
npm install
npx expo start  # Use Expo Go app to scan QR code
```

## Development

### Environment Variables

Copy `.env.example` to `.env.local` in each directory and add your credentials:

```bash
# Backend
DATABASE_URL=postgresql://user:password@localhost:5432/healthreport_development
CLAUDE_API_KEY=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_ENDPOINT=
RESEND_API_KEY=
SENTRY_DSN=

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SENTRY_DSN=
```

### Running Tests

```bash
# Backend
cd backend
bundle exec rspec

# Web
cd web
npm run test

# Mobile
cd mobile
npm run test
```

### Linting

```bash
# Backend
cd backend
bundle exec rubocop

# Web
cd web
npm run eslint

# Mobile
cd mobile
npm run eslint
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed system design, technology stack, database schema, API specification, and implementation roadmap.

## Phases

- **Phase 1:** Foundation & Auth (Weeks 1-3)
- **Phase 2:** Report Upload & OCR (Weeks 4-6)
- **Phase 3:** AI Analysis & Safety (Weeks 7-9)
- **Phase 4:** Health Timeline & Trends (Weeks 10-12)
- **Phase 5:** Diet Guidance (Weeks 13-15)
- **Phase 6:** Doctor Discovery (Weeks 16-18)
- **Phase 7:** Mobile & Play Store (Weeks 19-21)
- **Phase 8:** Production Hardening & Launch (Weeks 22-24)

## Deployment

### Staging

```bash
git push origin dev
# GitHub Actions deploys to Render staging
```

### Production

```bash
git push origin main
# GitHub Actions deploys to production
```

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Create a Pull Request

## Security

- All medical data is encrypted at rest and in transit
- API endpoints require JWT authentication
- File uploads are stored in R2 with signed URLs only
- Sensitive fields are encrypted in the database
- See [ARCHITECTURE.md](./ARCHITECTURE.md#security--privacy) for details

## Privacy

Users can:
- Export their data (GDPR right to portability)
- Delete their account and medical reports
- Revoke AI analysis consent

See [ARCHITECTURE.md](./ARCHITECTURE.md#privacy-controls-user-rights) for details.

## Support

For questions or issues, please create a GitHub issue or contact the development team.

## License

Copyright © 2026 RxAnalyze. All rights reserved.
