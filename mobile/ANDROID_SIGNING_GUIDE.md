# Android Signing & Play Store Submission Guide

## 📱 Overview

RxAnalyze will be signed using **Expo EAS Build**, which handles all Android signing automatically. You do NOT need to create a keystore manually.

## 🔑 Signing Flow

### Step 1: Link Expo Account (When Ready to Build)
```bash
cd mobile
npx eas login
# Enter your Expo account credentials
```

### Step 2: Configure EAS Credentials
```bash
npx eas credentials
# Select "Android"
# Choose "Production" for Play Store
# EAS will generate and store signing credentials automatically
```

### Step 3: Build for Play Store
```bash
eas build --platform android --profile production
# This generates a signed APK/AAB ready for Play Store
```

## 📋 Required Information for EAS

When setting up credentials, have this ready:

| Field | Value |
|-------|-------|
| **App Package Name** | com.healthreport.app |
| **Keystore Password** | (EAS generates automatically) |
| **Key Alias** | (EAS generates automatically) |
| **Key Password** | (EAS generates automatically) |

## 🎯 What EAS Provides

- ✅ Generates RSA 2048-bit keystore (9125 days = 25 years)
- ✅ Stores keystore securely (encrypted on EAS servers)
- ✅ Manages signing certificates
- ✅ Enables instant updates via EAS Updates

## 🏪 Play Store Submission (Next Phase)

Once you have:
1. Google Play Store Developer Account ($25 registration)
2. Play Store app listing created
3. Privacy policy URL
4. Medical disclaimer confirmed

Then submit via:
```bash
eas submit --platform android --latest
# Follow interactive prompts to upload to Play Store
```

## 🔐 Security Best Practices

1. **Never commit keystore files to git** ❌
2. **Let EAS manage all credentials** ✅
3. **Keep Expo account credentials safe** ✅
4. **Use 2FA on Expo account** ✅

## 📝 Production Build Configuration

The `eas.json` is already configured with:
- **Distribution**: `play-store` (signed with upload certificate)
- **Build Profile**: `production`
- **Track**: `internal` (test track before general release)

## 🚀 When to Proceed

You're ready to build when:
- ✅ App version = 1.0.0 (done)
- ✅ eas.json configured (done)
- ✅ Privacy policy page created
- ✅ Medical disclaimer page created
- ✅ Google Play account ready
- ✅ App listing drafted

## ⚠️ Important Notes

- **First build takes ~30 minutes** (EAS needs to install dependencies)
- **Subsequent builds take ~10-15 minutes**
- **Keep app.json version in sync** with version codes
- **Each Play Store update needs a new version bump**

## Next Steps

1. Create privacy policy page (Priority 2)
2. Create medical disclaimer page (Priority 2)
3. Set up Google Play developer account
4. Run test build with `eas build --platform android --profile preview`
5. Test APK on Android device
6. Submit to Play Store

---

**Status**: App configuration ready. Signing will happen automatically via EAS Build.
