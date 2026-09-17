# RxAnalyze Version Management Guide

## 📦 Current Version: 1.0.0

### Version Format: MAJOR.MINOR.PATCH

- **MAJOR**: Significant feature releases, breaking changes (e.g., 1.0.0, 2.0.0)
- **MINOR**: New features, improvements (e.g., 1.1.0, 1.2.0)
- **PATCH**: Bug fixes, security patches (e.g., 1.0.1, 1.0.2)

## 🔄 Version Update Checklist

### For Every Release

**Step 1: Update app.json**
```json
{
  "expo": {
    "version": "X.Y.Z",           // Update this
    "runtimeVersion": "X.Y.Z",    // Keep in sync
    "ios": {
      "buildNumber": "N"           // Increment iOS build number
    },
    "android": {
      "versionCode": "N"           // Increment Android version code
    }
  }
}
```

**Step 2: Update package.json** (if present)
```json
{
  "version": "X.Y.Z"              // Keep in sync with app.json
}
```

**Step 3: Create git tag**
```bash
git tag -a "v1.0.0" -m "Release version 1.0.0"
```

**Step 4: Bump version codes**
- Android: Increment `versionCode` by 1 (e.g., 1 → 2)
- iOS: Increment `buildNumber` by 1 (e.g., 1 → 2)

## 📱 Platform-Specific Versioning

### Android (Play Store)
- `version`: Human-readable (1.0.0)
- `versionCode`: Integer that increases (must always increment, never decreases)
- Play Store enforces: `versionCode` must be higher than previous release

### iOS (App Store)
- `version`: Human-readable (1.0.0)
- `buildNumber`: Build identifier within a version
- App Store enforces: Cannot submit same version twice

## 🚀 Release Timeline

### v1.0.0 (Current)
- Initial Play Store release
- Core features: Report upload, analysis, doctor discovery
- Status: Ready for submission

### v1.1.0 (Next)
- Planned improvements from Phase 7
- Analytics integration
- Crash reporting

### v1.0.1 (Bug fix releases)
- Released as needed for critical bugs
- Example: Fix for Android 15 compatibility

## 📝 Release Notes Template

When updating version, create `RELEASE_NOTES_vX.Y.Z.md`:

```markdown
# RxAnalyze v1.0.0 Release Notes

## 🎉 New Features
- Feature 1
- Feature 2

## 🐛 Bug Fixes
- Fixed issue #1
- Fixed issue #2

## 🔒 Security
- Security patch 1

## 📊 Performance
- Improvement 1

## ⚠️ Breaking Changes
- None for v1.0.0
```

## 🔄 After First Release

### For v1.0.1 (patch):
```bash
# In app.json:
"version": "1.0.1"
"android": { "versionCode": 2 }
"ios": { "buildNumber": "2" }

git tag -a "v1.0.1" -m "Release v1.0.1 - Bug fixes"
```

### For v1.1.0 (minor):
```bash
# In app.json:
"version": "1.1.0"
"android": { "versionCode": 3 }
"ios": { "buildNumber": "3" }

git tag -a "v1.1.0" -m "Release v1.1.0 - New features"
```

## ⚠️ Critical Rules

1. ❌ Never decrease versionCode (Android won't accept it)
2. ❌ Never reuse a version already released
3. ✅ Always increment version codes before building
4. ✅ Keep runtimeVersion in sync with version
5. ✅ Test builds locally before Play Store submission

## 🔗 Versioning Links

- Android Play Store Requirements: https://developer.android.com/studio/publish/versioning
- iOS App Store Requirements: https://developer.apple.com/help/app-store-connect/reference/app-store-small-business-program

---

**Last Updated**: 2026-09-10 (v1.0.0 initial release)
