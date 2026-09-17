# Phase 7.3: Firebase Analytics & Sentry Setup Guide

**Status**: Configuration templates ready. Manual account setup required (free tier).

## 📊 Firebase Analytics

### What It Tracks (Free Tier)
- User engagement (sessions, screen views)
- Custom events (report upload, analysis view)
- User demographics
- Crash reporting
- Performance monitoring
- No daily/monthly limits - completely free

### Step-by-Step Setup

**Step 1: Create Firebase Project**
1. Go to: https://console.firebase.google.com
2. Click "Add Project"
3. Project name: `RxAnalyze` (or healthreport)
4. Region: Choose closest to your users (e.g., India)
5. Wait for project creation (2-3 minutes)

**Step 2: Get Configuration**
1. In Firebase Console, click "Project Settings" (⚙️)
2. Under "Your apps", select Android
3. Enter package name: `com.healthreport.app`
4. Download `google-services.json`
5. Copy to: `mobile/android/app/google-services.json`

**Step 3: Install Dependencies**
```bash
cd mobile
npm install @react-native-firebase/app @react-native-firebase/analytics
```

**Step 4: Update app.json Plugins**
```json
{
  "expo": {
    "plugins": [
      "@react-native-firebase/app"
    ]
  }
}
```

### Custom Events to Track

Example event logging:
```typescript
import { getAnalytics, logEvent } from '@react-native-firebase/analytics';

const analytics = getAnalytics();

// Report upload event
logEvent(analytics, 'report_uploaded', {
  report_type: 'lab_test',
  file_size_mb: 2.5,
});

// Analysis view event
logEvent(analytics, 'analysis_viewed', {
  report_id: '123abc',
  duration_seconds: 45,
});
```

---

## 🐛 Sentry Crash Reporting

### What It Tracks (Free Tier - 50,000 events/month)
- Uncaught exceptions
- JavaScript errors
- Native crashes
- Performance monitoring
- Error source maps
- Breadcrumb trail before crash
- Automatically captures stack traces

### Step-by-Step Setup

**Step 1: Create Sentry Account**
1. Go to: https://sentry.io
2. Click "Sign Up" (free tier available)
3. Create account with email
4. Choose "React Native" as platform
5. Create organization and project

**Step 2: Get Sentry DSN**
1. In Sentry dashboard, go to Project Settings
2. Find "Client Keys (DSN)"
3. Copy the DSN (looks like: https://xxxxx@xxxxx.ingest.sentry.io/xxxxx)

**Step 3: Add to .env.production**
```bash
SENTRY_DSN=https://your-dsn-here
```

**Step 4: Install Sentry SDK**
```bash
cd mobile
npm install @sentry/react-native
npx sentry-wizard --integration reactnative
```

**Step 5: Initialize in App**
Create `lib/sentry.ts`:
```typescript
import * as Sentry from "@sentry/react-native";

export const initSentry = () => {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.REACT_APP_ENVIRONMENT || 'production',
    tracesSampleRate: 1.0,
    attachStacktrace: true,
  });
};
```

### Custom Error Tracking

```typescript
import * as Sentry from "@sentry/react-native";

// Capture custom error
try {
  // Some operation
} catch (error) {
  Sentry.captureException(error);
}

// Add breadcrumb (context before error)
Sentry.addBreadcrumb({
  category: 'report',
  message: 'User uploaded lab report',
  level: 'info',
});

// Set user context
Sentry.setUser({
  id: user.id,
  email: user.email,
});
```

---

## 🔗 Integration Points

### Firebase Events to Implement
```typescript
// Home screen
logEvent('home_screen_viewed', { timestamp: new Date() });

// Report upload
logEvent('report_uploaded', { 
  type: prescription|lab_test|scan,
  file_size: number,
  duration_ms: number
});

// Analysis view
logEvent('analysis_viewed', {
  report_id: string,
  analysis_type: ai|traditional,
  time_spent_ms: number
});

// Doctor search
logEvent('doctor_search', {
  location: string,
  specialty: string,
  results_count: number
});

// App crashes (automatic)
```

### Sentry Events to Monitor
```
- JSON parse errors
- Network timeouts
- API authentication failures
- File upload failures
- Out of memory crashes
- Native module crashes
```

---

## 📱 Production Configuration

### app.json Addition
```json
{
  "expo": {
    "plugins": [
      "@react-native-firebase/app",
      ["@react-native-firebase/analytics", {}]
    ],
    "extra": {
      "sentryDsn": "...",
      "firebaseProjectId": "..."
    }
  }
}
```

### .env.production Additions
```bash
# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_APP_ID=your-app-id
REACT_APP_FIREBASE_ENABLED=true

# Sentry
SENTRY_DSN=https://your-dsn@sentry.io/project-id
SENTRY_ENVIRONMENT=production
SENTRY_TRACES_SAMPLE_RATE=1.0
```

---

## 🎯 Monitoring Dashboard

### Firebase Analytics Dashboard
After setup, view at: https://console.firebase.google.com/analytics
- **Real-time events**: See users and actions live
- **Audience**: Understand user segments
- **Funnels**: Track user journeys
- **Retention**: Measure user return rate
- **Custom reports**: Create your own

### Sentry Dashboard
After setup, view at: https://sentry.io
- **Issues**: Grouped error tracking
- **Releases**: Track errors by app version
- **Performance**: Monitor app speed
- **Replays**: Watch error context (paid)
- **Alerts**: Get notified of critical issues

---

## 🚀 Deployment Steps

### Before EAS Build
1. ✅ Create Firebase project
2. ✅ Create Sentry account
3. ✅ Download google-services.json
4. ✅ Get Sentry DSN
5. ✅ Update .env.production
6. ✅ Install SDK packages
7. ✅ Initialize in app code

### In App.tsx
```typescript
import { initSentry } from './lib/sentry';

// Initialize Sentry before rendering
initSentry();

export default function App() {
  return (
    // Your app
  );
}
```

### Build Command
```bash
# Development (with logging)
eas build --platform android --profile preview

# Production (with analytics & crash reporting)
eas build --platform android --profile production
```

---

## 💰 Cost Breakdown

| Service | Free Tier | Cost |
|---------|-----------|------|
| **Firebase Analytics** | Unlimited | ✅ Free |
| **Firebase Crash Reporting** | Included | ✅ Free |
| **Sentry** | 50k events/month | ✅ Free |
| **Sentry Performance** | Included (50k) | ✅ Free |
| **Total Cost** | Complete coverage | ✅ $0/month |

---

## 📋 Pre-Submission Checklist

- [ ] Firebase project created
- [ ] google-services.json downloaded
- [ ] Sentry account created with DSN
- [ ] .env.production updated with credentials
- [ ] Dependencies installed
- [ ] Sentry initialized in App.tsx
- [ ] Firebase Analytics events defined
- [ ] Test events logged locally
- [ ] Test crash reporting (intentional error)
- [ ] Verify dashboard shows data

---

## ⚡ Quick Start (15 minutes)

1. **Create Firebase project** (5 min): https://console.firebase.google.com
2. **Download google-services.json** (2 min)
3. **Create Sentry account** (3 min): https://sentry.io
4. **Get Sentry DSN** (2 min)
5. **Copy credentials to mobile/.env.production** (1 min)
6. **Installation & setup ready** (next phase)

---

## 🔒 Privacy & Compliance

### Data Collected by Firebase
- ✅ Screen views and events (anonymized)
- ✅ App version and OS version
- ❌ Medical report contents (NOT collected)
- ❌ User identifiable info (unless you set it)

### Data Collected by Sentry
- ✅ Error stack traces
- ✅ Breadcrumbs (app actions before crash)
- ✅ Device info
- ❌ Medical data (never sent)
- ❌ PII (unless in error message)

Both services have privacy policies and comply with GDPR/CCPA.

---

## 📞 Support

**Firebase Support**: https://firebase.google.com/support
**Sentry Support**: https://sentry.io/support
**Expo Docs**: https://docs.expo.dev/versions/latest/

---

**Status**: Ready for manual account setup → Phase 7.3 implementation
