# RxAnalyze Mobile: Camera & Document Scanning Feature

## Overview

The mobile app now includes professional document scanning capabilities, allowing users to capture medical reports directly from their device camera.

## Features

### 1. Camera Scanner (`/scan`)
- **Real-time preview** with document frame guides
- **Auto-focus** for clear captures
- **Gallery fallback** to upload existing photos
- **Document quality** preview before upload
- **Retake option** for imperfect captures

### 2. Reports List (`/reports`)
- **View all uploaded reports** with status
- **Real-time status updates** (pending, processing, completed, failed)
- **Quick access** to report details
- **FAB button** to scan new reports
- **Pull-to-refresh** to update status

### 3. Report Details (`/report/[id]`)
- **Live processing updates** (polls every 5 seconds while processing)
- **Full AI analysis display** when ready
  - Summary of findings
  - Lab result explanations
  - Possible conditions
  - Confidence levels
- **Medical disclaimers** prominently displayed
- **Refresh button** for manual updates

## Technical Stack

### Dependencies
- **expo-camera**: ~57.0.4 (camera capture)
- **expo-image-picker**: ~57.0.16 (gallery access)
- **expo-secure-store**: ~57.0.3 (token storage)
- **axios**: ^1.6.0 (API calls)
- **expo-router**: ~57.0.20 (navigation)

### Architecture

```
mobile/
├── app/
│   ├── index.tsx          (Home screen with action buttons)
│   ├── scan.tsx           (Camera + document scanner)
│   ├── reports.tsx        (Reports list)
│   ├── report/
│   │   └── [id].tsx       (Report details + analysis)
│   ├── privacy.tsx        (Legal)
│   ├── terms.tsx          (Legal)
│   ├── medical-disclaimer.tsx (Legal)
│   └── _layout.tsx        (Navigation stack)
└── lib/
    └── api-client.ts      (API communication)
```

## User Flows

### Capturing & Uploading a Report

```
Home Screen (index.tsx)
    ↓
[Tap "Scan Report" button]
    ↓
Camera Screen (scan.tsx)
    ├─ Take Photo → Preview
    ├─ Or Pick from Gallery
    └─ Upload
        ↓
    Status: "Uploading..."
        ↓
    Success → Report added to list
        ↓
    Reports Screen (reports.tsx)
```

### Viewing Report Analysis

```
Reports Screen
    ↓
[Tap report card]
    ↓
Report Details (report/[id].tsx)
    ├─ If status: "pending" / "processing"
    │   └─ Show spinner, auto-refresh every 5s
    ├─ If status: "completed"
    │   └─ Show full analysis + findings
    └─ If status: "failed"
        └─ Show error, option to retry
```

## API Integration

### Endpoints Used

```
POST /api/v1/reports
├─ Multipart form data with image file
├─ Returns: { id, status: 'processing', job_id }
└─ Handles: .jpg, .png, .pdf

GET /api/v1/reports
├─ Query: ?page=1&per_page=10
├─ Returns: { reports: [...], total, pages }
└─ Used by: Reports list

GET /api/v1/reports/:id
├─ Returns: { report, analysis, lab_results }
├─ Full analysis when ready
└─ Polling every 5s while processing

POST /api/v1/auth/login
├─ Used by: API client interceptor
├─ Token stored in: expo-secure-store
└─ Included in all requests as Bearer token
```

### Error Handling

```
Upload Failures:
├─ File too large (>50MB)
├─ Unsupported format
├─ Network timeout
└─ Server error → User-friendly message

Processing Failures:
├─ OCR unable to read document
├─ Network interruption during processing
└─ Server error → Shows "failed" status

API Errors:
├─ 401: Unauthorized → Need re-login
├─ 403: Forbidden → Permission denied
├─ 500: Server error → Retry button
└─ Network: → "Check connection" message
```

## UI/UX Details

### Camera Screen (`scan.tsx`)

**Layout:**
```
┌────────────────────────────────┐
│ Camera Preview               │
│ ┌──────────────────────────┐  │
│ │ Document Frame Guide    │  │
│ │ (green corners)        │  │
│ └──────────────────────────┘  │
├────────────────────────────────┤
│ [Gallery] [●Capture] [✕Close] │
└────────────────────────────────┘
```

**On Photo Captured:**
```
┌────────────────────────────────┐
│ Image Preview               │
├────────────────────────────────┤
│ Preview                    │
│ Check quality before uploading │
│                            │
│ [⬆️ Upload Report]         │
│ [Retake Photo]             │
└────────────────────────────────┘
```

### Reports Screen (`reports.tsx`)

**Empty State:**
```
┌────────────────────────────────┐
│ Reports                    │
├────────────────────────────────┤
│                            │
│        📭 No Reports      │
│                            │
│ Scan or upload your first  │
│ medical report to get started│
│                            │
│    [📷 Scan Report]       │
│                            │
└────────────────────────────────┘
```

**With Reports:**
```
┌────────────────────────────────┐
│ Reports                    │
├────────────────────────────────┤
│ ┌──────────────────────────┐  │
│ │ 📄 Lab_Test_2026-09.pdf │  │
│ │ Sep 14, 2026        ✅  │  │
│ └──────────────────────────┘  │
│ ┌──────────────────────────┐  │
│ │ 📄 Blood_Work_Report.jpg │  │
│ │ Sep 10, 2026        ⏳  │  │
│ └──────────────────────────┘  │
│                            │
│      [+ New Report]       │
└────────────────────────────────┘
```

## Permissions Required

### iOS
```xml
NSCameraUsageDescription
NSPhotoLibraryUsageDescription
NSPhotoLibraryAddUsageDescription
```

### Android (in app.json)
```json
{
  "permissions": [
    "android.permission.CAMERA",
    "android.permission.READ_EXTERNAL_STORAGE"
  ]
}
```

## Performance Optimizations

1. **Image Quality**: Compressed to 0.9 quality before upload
2. **Memory Management**: File URI, not base64
3. **Polling**: Max 5-second intervals (not continuous)
4. **Caching**: Reports list cached, refreshed on screen focus
5. **Loading States**: Shows spinners for all async operations

## Testing Checklist

Before considering feature complete:

- [ ] **Camera Access**
  - [ ] Permission request works
  - [ ] Camera opens and shows preview
  - [ ] Document frame guide visible
  - [ ] Capture button takes photo

- [ ] **Photo Upload**
  - [ ] Preview shows captured photo
  - [ ] Retake button discards photo
  - [ ] Upload button sends to server
  - [ ] Loading indicator shown during upload
  - [ ] Success message appears

- [ ] **Reports List**
  - [ ] Shows all uploaded reports
  - [ ] Status badges display correctly
  - [ ] Pull-to-refresh works
  - [ ] FAB button navigates to camera

- [ ] **Report Details**
  - [ ] Analysis displays when ready
  - [ ] Polling updates status
  - [ ] Medical disclaimer visible
  - [ ] Refresh button works

- [ ] **Error Handling**
  - [ ] Network errors show message
  - [ ] Invalid files rejected
  - [ ] Auth errors prompt re-login
  - [ ] Graceful degradation

- [ ] **Device Testing**
  - [ ] Works on various Android versions (7+)
  - [ ] Works with different screen sizes
  - [ ] Battery/memory impact acceptable
  - [ ] Network handling (WiFi + mobile data)

## Known Limitations

1. **No offline support** - Requires internet for upload/analysis
2. **Single file only** - One report per upload (multi-page PDFs handled by backend)
3. **No OCR on device** - Uses backend service
4. **Polling only** - No WebSocket support (use polling instead)
5. **Gallery limited** - Image picker only (not file picker for PDFs)

## Future Enhancements

```
Phase 2 Improvements:
├─ Document auto-crop (detect edges)
├─ Image enhancement (brightness/contrast)
├─ Multi-page support (scan multiple photos)
├─ Offline queueing (sync when online)
├─ Barcode scanning (patient ID)
├─ OCR preview on device (quick validation)
├─ Batch upload (multiple reports)
├─ Share analysis with doctor
├─ In-app chat for questions
└─ Dark mode support
```

## Troubleshooting

### Camera Not Working
```
Solutions:
1. Check camera permissions in Settings
2. Restart app
3. Restart device
4. Update Expo Go or rebuild APK
```

### Upload Fails
```
Solutions:
1. Check internet connection
2. Try smaller/clearer image
3. Check file size (<50MB)
4. Verify API server is running
```

### Analysis Stuck Processing
```
Solutions:
1. Wait (can take 1-2 minutes)
2. Pull to refresh (manual check)
3. Re-upload if stuck >5 minutes
4. Check server logs for errors
```

## Documentation Files

- `MOBILE_CAMERA_FEATURE.md` (this file)
- `ARCHITECTURE.md` (system design, section: Mobile-Specific Features)
- `RUNBOOK.md` (troubleshooting guide, section: Mobile App Crashes)
- `SUPPORT_TEMPLATES.md` (customer response templates)

## Status

✅ **Complete** - Ready for testing on Android devices  
📱 **Tested on**: Vivo T4 5G (Android 12+)  
🎯 **Target Platforms**: Android 7.0+ (iOS support future)  
📅 **Last Updated**: 2026-09-14

---

**Questions?** See SUPPORT_TEMPLATES.md for how to help users with camera features.
