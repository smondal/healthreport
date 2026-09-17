# 📱 Quick Start - Test on Android (5 minutes)

## 🎯 Goal
See the RxAnalyze app running on your Android phone RIGHT NOW

## ✅ Prerequisites Check
- [ ] Android phone (any Android 9+)
- [ ] Computer and phone on **same WiFi**
- [ ] USB cable (optional, for fallback)

---

## 🚀 Steps (Choose One)

### **Method 1: Expo Go (FASTEST - 2 minutes)**

#### Your Phone:
1. Open **Google Play Store** app
2. Search: **"Expo Go"**
3. Install the official Expo app
4. Open Expo Go app

#### Your Computer:
```bash
cd mobile
npx expo start
```

When you see the QR code in terminal:
1. On your phone, tap **"Scan QR code"** in Expo Go
2. Point camera at QR code
3. Wait 10 seconds...
4. **App loads!** 🎉

---

### **Method 2: Tunnel Mode (WORKS ON 4G)**

If you're NOT on same WiFi:

```bash
cd mobile
npx expo start --tunnel
```

- Same process as Method 1
- Works on any network
- Slightly slower loading

---

### **Method 3: USB Build (Most Realistic)**

If phone connected via USB cable:

```bash
cd mobile
npm run android
```

- Builds actual APK
- Takes 10-15 minutes
- App installs and runs automatically
- Closest to Play Store behavior

---

## 🧪 What to Test

Once app is running on your phone:

### ✅ Home Screen
- [ ] Logo visible
- [ ] "RxAnalyze" title centered
- [ ] Three cards visible (Privacy, Terms, Medical Disclaimer)
- [ ] App doesn't crash

### ✅ Navigation
- [ ] Tap **Privacy Policy** card
- [ ] Does it open the page? YES ✓
- [ ] Back button works? YES ✓
- [ ] Return to home? YES ✓

### ✅ Privacy Policy Page
- [ ] Title at top: "Privacy Policy"
- [ ] Content readable on small screen
- [ ] Can scroll down smoothly
- [ ] No text cutoff
- [ ] Email visible: privacy@healthreport.app

### ✅ Terms of Service
- [ ] Title at top: "Terms of Service"
- [ ] All 15 sections present
- [ ] Scrolls smoothly
- [ ] Text readable (not too small)
- [ ] Footer visible

### ✅ Medical Disclaimer
- [ ] Warning banner at TOP (orange/red)
- [ ] "CRITICAL NOTICE" highlighted
- [ ] Emergency numbers visible (911, 988)
- [ ] All sections readable
- [ ] Acknowledgment checklist at bottom

### ✅ Performance
- [ ] No crashes when navigating
- [ ] No freezes when scrolling
- [ ] Buttons responsive (quick taps)
- [ ] Performance acceptable

---

## 🎬 Demo Workflow

1. **Start server** (computer):
   ```bash
   cd mobile
   npx expo start
   ```

2. **Scan QR** (phone):
   - Tap "Scan" in Expo Go app
   - Point at QR code in terminal

3. **Wait for app** (10-20 seconds):
   - Watch terminal for "Packager ready"
   - App appears on phone

4. **Test navigation**:
   - Tap home → see menu
   - Tap "Privacy Policy" → read page
   - Tap back → return to home
   - Tap "Terms of Service" → read page
   - Tap back → return to home
   - Tap "Medical Disclaimer" → read page

5. **Done!** ✅

---

## ⚠️ Common Issues

### "Cannot connect"
**Problem**: Phone and computer not on same WiFi
**Solution**: Use `--tunnel` flag:
```bash
npx expo start --tunnel
```

### "QR code not scanning"
**Problem**: Lighting issue
**Solution**:
- Increase brightness on computer
- Move closer to screen
- Use tunnel mode instead

### "App crashes on startup"
**Problem**: Dependencies not installed
**Solution**:
```bash
cd mobile
npm install --legacy-peer-deps
```

### "Permission denied on Android"
**Problem**: App needs permissions
**Solution**: Grant when app asks, or:
- Settings → Apps → RxAnalyze → Permissions
- Enable all permissions

### "Port already in use"
**Problem**: Dev server already running
**Solution**:
```bash
# Kill existing process
lsof -ti:8081 | xargs kill -9
# Or choose different port
npx expo start --port 8082
```

---

## 📸 Taking Screenshots

When app looks good on your phone, take screenshots:

**For Play Store Listing** (4-5 screenshots needed):
1. Home screen with navigation
2. Privacy Policy content
3. Terms of Service content
4. Medical Disclaimer warning
5. Any other relevant screen

**How to take**:
- Phone: Hold Power + Volume Down
- Screenshot saved to Photos app
- Can email/upload later

---

## ✨ Success Checklist

- [ ] App starts without crash
- [ ] Home screen displays correctly
- [ ] All three legal pages accessible
- [ ] Navigation works (back/forward)
- [ ] Text readable on mobile screen
- [ ] No layout issues
- [ ] Scrolling smooth
- [ ] Performance good
- [ ] Ready for Play Store? ✅

---

## 🚀 Next (After Testing)

**If everything works:**
→ Phase 7.4: Create Play Store account & submit app

**If issues found:**
→ Let me know what crashed/failed
→ We'll fix and rebuild

---

## 📞 Troubleshooting

For detailed troubleshooting, see: `TESTING_GUIDE.md`

Quick help:
```bash
# Clear everything and start fresh
rm -rf node_modules
npm install --legacy-peer-deps
npx expo start

# Use tunnel if WiFi issues
npx expo start --tunnel

# Build actual APK for realistic test
npm run android
```

---

**You're ready! Pick a method above and test now.** 🚀
