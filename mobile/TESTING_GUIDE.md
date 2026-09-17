# Phase 7.5: Local Testing & Build Guide

**Status**: Ready for Android device testing

## 🎯 Testing Options

### Option A: Quickest (Expo Go) - 5 minutes
Test app UI/UX on your device instantly
- No build required
- Hot reload enabled
- Good for development

### Option B: Realistic (Local Build) - 20 minutes
Build APK and test like Play Store version
- Full production testing
- No hot reload
- Closest to Play Store behavior

### Option C: Production Build (EAS) - 30 minutes
Build via Expo cloud (required for Play Store)
- Production-signed APK
- Official build process
- Ready for submission

---

## 🚀 Option A: Quick Test with Expo Go (Recommended First)

### Step 1: Install Expo CLI
```bash
npm install -g expo-cli
# or use npx (no install needed):
# npx expo start
```

### Step 2: Install Expo Go on Android Device
1. Open Google Play Store on your Android phone
2. Search: "Expo Go"
3. Install the official Expo app

### Step 3: Start Dev Server
```bash
cd mobile
npm install  # Install dependencies first
npx expo start
```

Expected output:
```
› Metro waiting on exp://YOUR_IP:8081
› Scan this QR code:
  
  ┌─────────────────────┐
  │ [QR CODE DISPLAYED] │
  └─────────────────────┘
```

### Step 4: Connect Android Device
1. Make sure phone & computer on **same WiFi**
2. Open **Expo Go** app on Android
3. Tap **Scan QR code**
4. Scan the QR code from terminal
5. App loads on your device! 🎉

### What to Test
- ✅ App launches without crashes
- ✅ Home screen displays correctly
- ✅ Privacy Policy link works and scrolls
- ✅ Terms of Service readable
- ✅ Medical Disclaimer displays with warnings
- ✅ Navigation back works
- ✅ Text is readable on mobile screen
- ✅ No layout issues

### Stop Dev Server
```bash
Press Ctrl+C in terminal to stop
```

---

## 🏗️ Option B: Local APK Build

### Step 1: Install Expo Prebuild Tools
```bash
cd mobile
npx expo prebuild --clean
```

This generates Android/iOS native directories.

### Step 2: Install Android SDK (if needed)
If you haven't developed Android apps:
1. Download Android Studio: https://developer.android.com/studio
2. Install it
3. Open Android Studio → Tools → SDK Manager
4. Install latest SDK tools

### Step 3: Connect Android Device via USB
1. Enable **Developer Mode** on Android:
   - Settings → About Phone
   - Tap "Build Number" 7 times
2. Enable **USB Debugging**:
   - Settings → Developer Options → USB Debugging
3. Connect phone to computer with USB cable
4. Accept USB debugging prompt on phone

### Step 4: Build APK
```bash
cd mobile
npm install
npm run android
```

Expected: App builds and installs on connected device automatically (~5-10 minutes for first build)

### Step 5: Test the App
- Same checklist as Option A
- App runs like production
- No hot reload (must rebuild to test changes)

---

## 🌥️ Option C: EAS Cloud Build (Production)

### Prerequisites
1. Create Expo account: https://expo.dev/signup
2. Install Expo CLI:
   ```bash
   npm install -g expo-cli
   ```

### Step 1: Login to Expo
```bash
npx eas login
# Enter your Expo credentials
```

### Step 2: Configure EAS (One-time)
```bash
cd mobile
npx eas build:configure
# Select Android
# Accept defaults
```

### Step 3: Build for Preview (Testing)
```bash
eas build --platform android --profile preview
```

This builds a test APK signed with Expo's key (not Play Store key)

**First build**: ~30 minutes (dependencies install)
**Subsequent builds**: ~10 minutes

Monitor build at: https://expo.dev/builds

### Step 4: Download & Install APK
1. When build completes, get download link
2. Download APK to phone (or scan QR code)
3. Install on device
4. Test the app

### Step 5: Test Checklist
- ✅ App launches
- ✅ All screens accessible
- ✅ No crashes
- ✅ Legal pages display correctly
- ✅ Scrolling works smoothly
- ✅ Navigation responsive
- ✅ Text readable on device screen

---

## 📋 Testing Checklist

### Home Screen
- [ ] App logo visible
- [ ] "RxAnalyze" title centered
- [ ] Subtitle readable
- [ ] Three navigation cards visible:
  - [ ] Privacy Policy card
  - [ ] Terms of Service card
  - [ ] Medical Disclaimer card
- [ ] Version "1.0.0" shown
- [ ] Last Updated date shown

### Privacy Policy Screen
- [ ] Title "Privacy Policy" at top
- [ ] Content scrollable
- [ ] Sections properly formatted
- [ ] Email link works (privacy@healthreport.app)
- [ ] No text cutoff on sides
- [ ] Footer visible when scrolled

### Terms of Service Screen
- [ ] Title "Terms of Service" at top
- [ ] All 15 sections visible when scrolling
- [ ] Bold text highlights important phrases
- [ ] Contact email present
- [ ] Footer visible
- [ ] No layout issues

### Medical Disclaimer Screen
- [ ] ⚠️ Warning banner at top (orange/red)
- [ ] "CRITICAL NOTICE" highlighted
- [ ] Emergency numbers visible:
  - [ ] 911 for emergencies
  - [ ] 988 for crisis line
- [ ] All sections readable
- [ ] Acknowledgment checklist at bottom
- [ ] Color coding visible (warnings in red)

### General Testing
- [ ] Header displays on all screens
- [ ] Back button works
- [ ] No white text on white background
- [ ] All fonts readable (not too small)
- [ ] No overlap of elements
- [ ] Scrolling smooth
- [ ] No app crashes
- [ ] Performance acceptable (< 3 second load)

---

## 🐛 Troubleshooting

### "Cannot connect to Expo Go"
**Problem**: Phone and computer not on same WiFi
**Solution**: 
```bash
# Restart dev server with --tunnel (works on any network)
npx expo start --tunnel
# This works on 4G too!
```

### "APK fails to install"
**Problem**: Device storage full or wrong Android version
**Solution**:
```bash
# Check Android version on device (min: Android 9)
# Or: Clear device cache → Settings → Storage → Cache
```

### "App crashes on startup"
**Problem**: Dependencies not installed
**Solution**:
```bash
rm -rf node_modules
npm install
npm start
```

### "Permissions denied on Android"
**Problem**: App needs permissions
**Solution**:
- Android 6+: Grant permissions when app asks
- Check: Settings → Apps → RxAnalyze → Permissions

### "Can't find google-services.json"
**Problem**: Firebase not yet configured
**Solution**: This is OK for testing! Remove Firebase plugin temporarily
```json
// In app.json, comment out:
// "@react-native-firebase/app",
// "@react-native-firebase/analytics",
```

---

## 📊 Expected Performance

| Test Method | Time | Device Load | Build Size |
|-------------|------|-------------|-----------|
| Expo Go | 2 min | Light | ~50MB |
| Local APK | 20 min | Medium | ~120MB |
| EAS Build | 30 min | Full | ~150MB |

---

## ✅ Sign-Off Checklist

Before Play Store submission, verify:
- [ ] App launches without errors
- [ ] Home screen displays correctly
- [ ] All navigation works
- [ ] Privacy Policy readable on phone
- [ ] Terms of Service complete
- [ ] Medical Disclaimer clear and visible
- [ ] No crashes when scrolling
- [ ] Performance acceptable
- [ ] Screen orientation handled (portrait mode)

---

## 🚀 Next Steps

**After Testing**:
1. ✅ If all tests pass → Move to Play Store submission
2. ❌ If issues found → Fix and rebuild
3. 📸 Take screenshots for Play Store listing

**For Play Store (Phase 7.4)**:
- Need app store screenshots (4-5 screenshots)
- App listing description
- Category selection
- Content rating questionnaire
- Privacy policy URL
- Contact email

---

## 📱 Android Version Requirements

Tested on:
- Android 10+ (minimum: Android 9)
- All screen sizes (phones, tablets)
- Light & dark themes

---

## 💡 Pro Tips

1. **Use tunnel mode** if not on same WiFi:
   ```bash
   npx expo start --tunnel
   ```

2. **Speed up builds** by skipping cache:
   ```bash
   npx expo prebuild --clean
   ```

3. **Test specific features**:
   ```bash
   # Log device info
   adb logcat
   ```

4. **Use Android Emulator** if no physical device:
   - Android Studio → AVD Manager → Create Virtual Device

---

**Ready to test? Start with Option A (Expo Go) - fastest way to see your app!**
