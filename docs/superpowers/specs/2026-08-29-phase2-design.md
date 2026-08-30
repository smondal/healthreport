# Phase 2 Design: Report Upload, OCR, and Rich Dashboard

**Date:** 2026-08-29  
**Version:** 1.0  
**Status:** Design Approved  
**Scope:** Medical report upload → Claude Vision OCR → hybrid lab parsing → rich findings dashboard with trends

---

## Table of Contents

1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Database Schema](#database-schema)
4. [Backend API](#backend-api)
5. [Frontend Integration](#frontend-integration)
6. [Background Job System](#background-job-system)
7. [Claude Vision Integration](#claude-vision-integration)
8. [Lab Parsing Logic](#lab-parsing-logic)
9. [Error Handling & Retry Strategy](#error-handling--retry-strategy)
10. [Implementation Approach](#implementation-approach)

---

## Overview

Phase 2 enables users to upload medical reports (PDF/JPG/PNG) and receive AI-powered analysis with structured lab results and health trends.

**Key Features:**
- Drag-and-drop file upload (web) + camera/gallery (mobile)
- Synchronous processing for small files (<2MB), asynchronous for large files
- Claude Vision API for OCR (superior medical document understanding)
- Hybrid lab result parsing (hardcoded patterns first, Claude fallback)
- Rich dashboard: findings table + trends chart + risk indicators
- Real-time status polling for async processing
- Comprehensive error handling with user-facing retry options

**Success Criteria:**
- Users upload PDF/JPG/PNG reports successfully
- System extracts lab results accurately (HbA1c, cholesterol, CBC, etc.)
- Dashboard displays findings within 10 seconds (small files) or notifies of processing (large files)
- Multi-report trend analysis shows improvement/stability/worsening patterns
- All errors result in clear user messaging + retry capability

---

## System Architecture

### High-Level Data Flow

```
User Upload (Web/Mobile)
    ↓
Rails API validates file (type, size, quota)
    ↓
Store to Cloudflare R2 (private, signed URL)
    ↓
Decision Tree:
    ├─ file < 2MB?
    │   → Sync path: Call Claude Vision → parse → return results (< 10s)
    │
    └─ file >= 2MB?
        → Async path: Enqueue ReportProcessingJob → return pending status
           Frontend polls /status every 3s until completed
    ↓
Backend Processing (Sync or Async Job):
    1. Download file from R2
    2. Call Claude Vision API (extract text from PDF/image)
    3. Parse labs (hardcoded patterns for known tests)
    4. If < 3 tests found, fallback to Claude for structured extraction
    5. Calculate trends (compare against user's previous reports)
    6. Call Claude for analysis (possible conditions, education, urgency)
    7. Store all results in PostgreSQL
    8. Mark report as completed
    ↓
Frontend:
    ├─ Sync: Render dashboard immediately with findings + trends
    └─ Async: Show spinner, poll status, render when ready
```

### Component Responsibilities

| Component | Responsibility |
|-----------|-----------------|
| **Rails API** | File validation, R2 storage, Solid Queue job enqueuing, job status tracking |
| **Solid Queue Job** | Claude Vision calls, lab parsing, trend calculation, analysis, data persistence |
| **PostgreSQL** | Store findings, trends, analysis, job status |
| **Cloudflare R2** | Secure medical document storage (private, signed URLs only) |
| **Claude Vision API** | OCR text extraction from PDFs/images |
| **Claude Analysis API** | Structure lab data, identify possible conditions, generate education |
| **Frontend (Web/Mobile)** | Upload UI, status polling, dashboard display, error handling |

---

## Database Schema

### New Tables for Phase 2

#### `report_findings`
Extracted lab results from a single report.

```sql
CREATE TABLE report_findings (
  id UUID PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES medical_reports(id),
  test_name VARCHAR(255),           -- "HbA1c", "Total Cholesterol", etc.
  test_value VARCHAR(255),          -- "6.8", "180 mg/dL"
  unit VARCHAR(50),                 -- "%", "mg/dL", "K/uL", etc.
  reference_min FLOAT,              -- 4.0 for HbA1c min
  reference_max FLOAT,              -- 5.9 for HbA1c max
  status VARCHAR(20),               -- "normal", "abnormal", "critical"
  source_text TEXT,                 -- raw extracted text for audit trail
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  INDEX idx_report_id (report_id),
  INDEX idx_test_name (test_name)
);
```

#### `report_trends`
Historical trends for a test across multiple reports.

```sql
CREATE TABLE report_trends (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  test_name VARCHAR(255),           -- "HbA1c"
  values FLOAT ARRAY,               -- [6.5, 6.7, 6.8]
  dates DATE ARRAY,                 -- [2024-01, 2024-03, 2024-08]
  trend_direction VARCHAR(20),      -- "stable", "improving", "worsening"
  last_updated_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  INDEX idx_user_test (user_id, test_name)
);
```

#### `report_analysis`
Claude's structured analysis of the report.

```sql
CREATE TABLE report_analysis (
  id UUID PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES medical_reports(id),
  claude_response JSONB,            -- full API response (for audit)
  summary TEXT,                     -- human-readable paragraph
  possible_conditions JSONB,        -- [{name, severity, likelihood}, ...]
  urgency VARCHAR(20),              -- "low", "moderate", "high", "critical"
  education_points JSONB,           -- [{test, explanation}, ...]
  lifestyle_recommendations TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  INDEX idx_report_id (report_id)
);
```

#### `report_processing_jobs`
Track async job status for frontend polling.

```sql
CREATE TABLE report_processing_jobs (
  id UUID PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES medical_reports(id),
  job_id VARCHAR(255),              -- Solid Queue job identifier
  status VARCHAR(20),               -- "pending", "processing", "completed", "failed"
  progress_percent INT,             -- 0-100
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  INDEX idx_report_id (report_id),
  INDEX idx_status (status)
);
```

### Schema Modifications

**Modify `medical_reports` table:**
```sql
-- Already exists from Phase 1, no changes needed
-- processing_status, processed_at, processing_error already support Phase 2
```

---

## Backend API

### POST /api/v1/reports (Upload Endpoint)

**Request:**
```http
POST /api/v1/reports HTTP/1.1
Content-Type: multipart/form-data

file=<binary file content>
report_type=<optional: "general" | "lab" | "imaging"> (default: "general")
```

**Response (201 Created - Sync)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "uploaded_at": "2026-08-29T10:30:00Z",
  "findings": [
    {
      "test_name": "HbA1c",
      "value": 6.8,
      "unit": "%",
      "reference_min": 4.0,
      "reference_max": 5.9,
      "status": "abnormal"
    },
    {
      "test_name": "Fasting Glucose",
      "value": 120,
      "unit": "mg/dL",
      "reference_min": 70,
      "reference_max": 100,
      "status": "abnormal"
    }
  ],
  "file_size": 245000,
  "filename": "lab_report_aug2026.pdf"
}
```

**Response (201 Created - Async)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "processing",
  "uploaded_at": "2026-08-29T10:30:00Z",
  "file_size": 5242880,
  "filename": "large_report.pdf",
  "poll_url": "/api/v1/reports/550e8400-e29b-41d4-a716-446655440000/status",
  "estimated_processing_time_seconds": 30
}
```

**Response (422 Unprocessable Entity)**
```json
{
  "error": "File too large (max 50MB)",
  "status": 422
}
```

**Validation Logic:**
- File size: max 50MB
- MIME types: application/pdf, image/jpeg, image/png
- Rate limit: max 10 uploads per hour per user
- Quota: max 100 reports per user (enforced at Phase 3)

**Processing Logic:**
1. Validate file against constraints (size, type, quota, rate limit)
2. Store to R2 with encrypted key (private, user can't list bucket)
3. Create `medical_report` record with status: pending
4. Decide: if file < 2MB:
   - Call Claude Vision synchronously
   - Parse labs (hardcoded + Claude fallback)
   - Store findings, trends, analysis
   - Update report status: completed
   - Return full response with findings
5. Else (file >= 2MB):
   - Enqueue ReportProcessingJob
   - Create report_processing_jobs record
   - Return response with poll_url + status: processing

---

### GET /api/v1/reports/:id/status (Status Polling Endpoint)

**Request:**
```http
GET /api/v1/reports/550e8400-e29b-41d4-a716-446655440000/status HTTP/1.1
Authorization: Bearer <jwt_token>
```

**Response (200 OK - Processing)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "processing",
  "progress_percent": 45,
  "error": null
}
```

**Response (200 OK - Completed)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "progress_percent": 100,
  "error": null
}
```

**Response (200 OK - Failed)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "failed",
  "progress_percent": null,
  "error": "OCR service failed: Could not extract text from document"
}
```

**Polling Behavior:**
- Frontend polls every 3 seconds
- Max poll duration: 30 minutes
- After max duration without completion: show timeout error + offer retry

---

### GET /api/v1/reports/:id/dashboard (Full Viewer Data)

**Request:**
```http
GET /api/v1/reports/550e8400-e29b-41d4-a716-446655440000/dashboard HTTP/1.1
Authorization: Bearer <jwt_token>
```

**Response (200 OK)**
```json
{
  "report": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "uploaded_at": "2026-08-29T10:30:00Z",
    "filename": "lab_report_aug2026.pdf",
    "file_size": 245000,
    "processing_completed_at": "2026-08-29T10:30:15Z"
  },
  "findings": [
    {
      "test_name": "HbA1c",
      "value": 6.8,
      "unit": "%",
      "reference_min": 4.0,
      "reference_max": 5.9,
      "status": "abnormal"
    },
    {
      "test_name": "Fasting Glucose",
      "value": 120,
      "unit": "mg/dL",
      "reference_min": 70,
      "reference_max": 100,
      "status": "abnormal"
    },
    {
      "test_name": "Total Cholesterol",
      "value": 215,
      "unit": "mg/dL",
      "reference_min": 0,
      "reference_max": 200,
      "status": "abnormal"
    }
  ],
  "trends": {
    "HbA1c": {
      "values": [6.5, 6.7, 6.8],
      "dates": ["2026-04-15", "2026-06-20", "2026-08-29"],
      "direction": "worsening",
      "change_percent": 4.6
    },
    "Total Cholesterol": {
      "values": [200, 210, 215],
      "dates": ["2026-04-15", "2026-06-20", "2026-08-29"],
      "direction": "worsening",
      "change_percent": 7.5
    }
  },
  "analysis": {
    "summary": "Lab results show elevated HbA1c and cholesterol levels, suggesting possible prediabetes and dyslipidemia. Recommend consulting an endocrinologist for comprehensive evaluation.",
    "urgency": "moderate",
    "possible_conditions": [
      {
        "name": "Prediabetes",
        "severity": "moderate",
        "likelihood": 0.75,
        "description": "HbA1c 6.8% is in prediabetic range (5.7-6.4% normal)"
      },
      {
        "name": "Dyslipidemia",
        "severity": "moderate",
        "likelihood": 0.65,
        "description": "Total cholesterol 215 mg/dL exceeds recommended 200 mg/dL"
      }
    ],
    "education_points": [
      {
        "test": "HbA1c",
        "explanation": "Measures average blood glucose over 3 months. Higher levels indicate increased diabetes risk."
      },
      {
        "test": "Total Cholesterol",
        "explanation": "Sum of HDL, LDL, and triglycerides. High levels increase heart disease risk."
      }
    ],
    "lifestyle_recommendations": "Consider increasing physical activity to 150 min/week, reducing refined carbohydrates, and consulting a nutritionist.",
    "disclaimer": "This analysis is AI-generated and not a medical diagnosis. Always consult qualified healthcare professionals."
  }
}
```

---

## Frontend Integration

### Upload Component (React)

**File:** `web/app/reports/upload/page.tsx`

**Features:**
- Drag-and-drop zone (fallback: file picker button)
- File type + size validation (client-side)
- Progress bar during upload
- Error display with retry

**Flow:**
1. User drags file or selects via picker
2. Validate: file < 50MB, MIME type in [pdf, jpg, png, jpeg]
3. Show upload progress bar
4. POST /api/v1/reports
5. If response status: completed → navigate to dashboard, render findings
6. If response status: processing → show "Processing..." spinner, start polling

### Dashboard Component (React)

**File:** `web/app/reports/[id]/page.tsx`

**Sections:**
1. **Header:** Report name, upload date, urgency badge (low/moderate/high/critical)
2. **Findings Table:**
   - Columns: Test Name | Value | Unit | Reference Range | Status
   - Row colors: green (normal), orange (abnormal), red (critical)
3. **Trends Chart (Recharts):**
   - Line chart showing HbA1c, Cholesterol, etc. over time
   - X-axis: dates, Y-axis: values
   - Badges: "Improving" / "Stable" / "Worsening"
4. **Analysis Card:**
   - Summary paragraph
   - Possible Conditions with severity badges
   - Education Points (expandable)
   - Lifestyle Recommendations
   - Disclaimer banner
5. **Actions:** Download Report, Share, Delete

### Polling Component (Custom Hook)

**File:** `web/lib/useReportPolling.ts`

```typescript
export function useReportPolling(reportId: string) {
  const [status, setStatus] = useState<"processing" | "completed" | "failed">();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "completed") return; // Stop polling

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/v1/reports/${reportId}/status`);
        const data = await res.json();
        
        setStatus(data.status);
        setProgress(data.progress_percent || 0);
        
        if (data.status === "failed") {
          setError(data.error);
        }
      } catch (err) {
        // Network error, keep polling
        console.error("Poll error:", err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [reportId, status]);

  return { status, progress, error };
}
```

### State Management (Zustand)

**File:** `web/lib/auth.tsx` (extend existing AuthProvider)

Add to auth context:
```typescript
reports: {
  uploads: Map<string, { status, progress, error }>,
  dashboards: Map<string, dashboard_data>
}

actions: {
  startUpload(file),
  updateUploadStatus(reportId, status, progress),
  setDashboard(reportId, data),
  clearUpload(reportId)
}
```

---

## Background Job System

### ReportProcessingJob (Solid Queue)

**File:** `backend/app/jobs/report_processing_job.rb`

```ruby
class ReportProcessingJob < ApplicationJob
  queue_as :default
  sidekiq_options retry: 3

  def perform(report_id)
    report = MedicalReport.find(report_id)
    
    begin
      # 1. Download file from R2
      file_content = S3Client.get_object(report.r2_key)
      
      # 2. Call Claude Vision (extract text)
      extracted_text = ClaudeVisionClient.extract_text(file_content, report.mime_type)
      
      # 3. Parse labs (hardcoded patterns first)
      findings = LabParser.parse(extracted_text)
      
      # 4. If hardcoded parser returned < 3 tests, use Claude
      if findings.length < 3
        findings = ClaudeVisionClient.extract_labs(extracted_text)
      end
      
      # 5. Calculate trends
      trends = TrendCalculator.calculate(report.user, findings)
      
      # 6. Call Claude for analysis
      analysis = ClaudeAnalysisClient.analyze(findings, report.user.health_profile)
      
      # 7. Store everything
      ReportFinding.create_batch(report_id, findings)
      ReportTrend.update_user_trends(report.user_id, trends)
      ReportAnalysis.create(report_id, analysis)
      
      # 8. Mark as completed
      report.update(
        processing_status: :completed,
        processed_at: Time.current
      )
      
    rescue ClaudeVisionError => e
      report.update(
        processing_status: :failed,
        processing_error: "OCR failed: #{e.message}"
      )
    rescue => e
      Sentry.capture_exception(e)
      raise # Let Solid Queue retry
    end
  end
end
```

### Solid Queue Configuration

**File:** `backend/config/queue.yml`

```yaml
queues:
  - name: default
    concurrency: 2

production:
  queues:
    - name: default
      concurrency: 5
```

**File:** `backend/config/environments/development.rb`

```ruby
config.active_job.queue_adapter = :inline  # Process immediately (no background)
```

**File:** `backend/config/environments/production.rb`

```ruby
config.active_job.queue_adapter = :solid_queue
```

---

## Claude Vision Integration

### ClaudeVisionClient Service

**File:** `backend/app/services/claude_vision_client.rb`

```ruby
class ClaudeVisionClient
  def self.extract_text(file_content, mime_type)
    base64_content = Base64.strict_encode64(file_content)
    
    response = Anthropic::Messages.new(
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mime_type,
                data: base64_content
              }
            },
            {
              type: "text",
              text: "Extract all text and medical test results from this medical report. Return the exact text as it appears."
            }
          ]
        }
      ]
    )
    
    response.messages.first.content.first.text
  end

  def self.extract_labs(extracted_text)
    response = Anthropic::Messages.new(
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: <<~PROMPT
            Parse these medical lab results into JSON.
            Return ONLY valid JSON with this exact format (no markdown):
            {
              "findings": [
                {
                  "test_name": "HbA1c",
                  "value": "6.8",
                  "unit": "%",
                  "reference_min": 4.0,
                  "reference_max": 5.9
                }
              ]
            }
            
            Text to parse:
            #{extracted_text}
          PROMPT
        }
      ]
    )
    
    JSON.parse(response.messages.first.content.first.text)["findings"]
  end
end
```

### File Type Handling

- **PDFs:** Claude Vision converts internally, no pre-processing
- **JPG/PNG:** Base64 encode, send directly
- **Large PDFs (>20MB):** Split into pages, process separately, merge results

### Cost & Performance

```
Pricing: ~$0.003 per image + output tokens
Typical medical report: 1-5 pages → $0.01-0.05 per report
Expected usage: 10 uploads/month → ~$0.50/month in Vision costs
```

---

## Lab Parsing Logic

### LabParser Service (Hardcoded + Fallback)

**File:** `backend/app/services/lab_parser.rb`

```ruby
class LabParser
  HARDCODED_TESTS = {
    'HbA1c' => { unit: '%', ref_min: 4.0, ref_max: 5.9 },
    'Fasting Glucose' => { unit: 'mg/dL', ref_min: 70, ref_max: 100 },
    'Total Cholesterol' => { unit: 'mg/dL', ref_min: 0, ref_max: 200 },
    'HDL Cholesterol' => { unit: 'mg/dL', ref_min: 40, ref_max: 999 },
    'LDL Cholesterol' => { unit: 'mg/dL', ref_min: 0, ref_max: 100 },
    'Triglycerides' => { unit: 'mg/dL', ref_min: 0, ref_max: 150 },
    'TSH' => { unit: 'mIU/L', ref_min: 0.4, ref_max: 4.0 },
    'Hemoglobin' => { unit: 'g/dL', ref_min: 13.5, ref_max: 17.5 },
    'White Blood Cells' => { unit: 'K/uL', ref_min: 4.5, ref_max: 11.0 },
    'Platelets' => { unit: 'K/uL', ref_min: 150, ref_max: 400 },
    'Creatinine' => { unit: 'mg/dL', ref_min: 0.6, ref_max: 1.2 },
    'Albumin' => { unit: 'g/dL', ref_min: 3.5, ref_max: 5.5 },
    'AST' => { unit: 'U/L', ref_min: 10, ref_max: 40 },
    'ALT' => { unit: 'U/L', ref_min: 7, ref_max: 56 }
  }

  def self.parse(extracted_text)
    findings = []
    
    HARDCODED_TESTS.each do |test_name, config|
      # Match patterns like "HbA1c: 6.8" or "HbA1c | 6.8" or "HbA1c 6.8%"
      pattern = /#{Regexp.escape(test_name)}\s*[:|=\s]\s*([\d.]+)/i
      
      if match = extracted_text.match(pattern)
        value = match[1].to_f
        status = determine_status(value, config[:ref_min], config[:ref_max])
        
        findings << {
          test_name: test_name,
          value: value,
          unit: config[:unit],
          reference_min: config[:ref_min],
          reference_max: config[:ref_max],
          status: status,
          source_text: match[0]
        }
      end
    end
    
    findings
  end

  private

  def self.determine_status(value, ref_min, ref_max)
    if value < ref_min || value > ref_max
      :abnormal
    else
      :normal
    end
  end
end
```

### Fallback to Claude

In `ReportProcessingJob`:
```ruby
if findings.length < 3
  findings = ClaudeVisionClient.extract_labs(extracted_text)
end
```

---

## Error Handling & Retry Strategy

### Upload Validation Errors (Immediate, 4xx)

```ruby
# app/controllers/api/v1/reports_controller.rb
def create
  file = params[:file]
  
  # Validation
  if file.size > 50.megabytes
    return render json: { error: "File too large (max 50MB)" }, status: 422
  end
  
  unless valid_mime_type?(file)
    return render json: { error: "Invalid file type (pdf, jpg, png only)" }, status: 422
  end
  
  if user_exceeded_quota?(current_user)
    return render json: { error: "Upload limit exceeded (10/hour)" }, status: 429
  end
  
  # ... continue with upload
end
```

### Processing Errors (5xx, Async)

```ruby
class ReportProcessingJob < ApplicationJob
  queue_as :default
  sidekiq_options retry: 3  # Retry 3 times with exponential backoff

  rescue_from(ClaudeVisionError) do |exception|
    report = MedicalReport.find(report_id)
    report.update(
      processing_status: :failed,
      processing_error: "OCR service error: #{exception.message}"
    )
    # Don't re-raise; mark as failed permanently
  end

  rescue_from(StandardError) do |exception|
    Sentry.capture_exception(exception)
    raise # Let Solid Queue retry
  end
end
```

### Frontend Polling Error Handling

```typescript
const pollStatus = async () => {
  try {
    const res = await fetch(`/api/v1/reports/${reportId}/status`);
    const data = await res.json();
    
    if (data.status === "completed") {
      stopPolling();
      loadDashboard();
    } else if (data.status === "failed") {
      stopPolling();
      showError(`Processing failed: ${data.error}`);
      showRetryButton();
    }
  } catch (error) {
    // Network error, retry next poll cycle
    console.error("Poll error:", error);
  }
};

// Max poll duration: 30 minutes
const maxPolls = 600;
let pollCount = 0;
const interval = setInterval(() => {
  pollCount++;
  if (pollCount > maxPolls) {
    clearInterval(interval);
    showError("Report processing timed out. Please retry.");
    return;
  }
  pollStatus();
}, 3000);
```

### User-Facing Retry

When processing fails, show:
```
"Processing failed: OCR service error"
[Retry Processing] [Cancel]
```

On retry:
```
POST /api/v1/reports/:id/retry
  → Enqueue ReportProcessingJob again
  → Reset status to pending
  → Resume polling
```

---

## Implementation Approach

### Technology Stack (Confirmed)

| Component | Tech |
|-----------|------|
| File Upload | Multipart form-data (Rails, Next.js) |
| File Storage | Cloudflare R2 (S3-compatible API) |
| OCR | Claude Vision API |
| Lab Parsing | Hybrid (hardcoded + Claude) |
| Trends | SQL arrays + Ruby calculation |
| Background Jobs | Solid Queue (Rails 8 native) |
| Async/Await | Frontend polling (no WebSocket yet) |
| Dashboard Rendering | React + Recharts |

### Sync vs. Async Threshold

- **Sync path** (<2MB): CloudeVision + parsing + trends in request cycle (~10s), return results immediately
- **Async path** (>=2MB): Enqueue job, return pending status, poll for updates

### Extensibility (Phase 3+)

- Add more hardcoded tests without changing ReportProcessingJob
- Switch to medical ontology (SNOMED CT) for test names
- Add per-lab-vendor parsers (different formats for different labs)
- Add WebSocket for real-time status (replace polling)
- Add email notifications when processing completes

---

## Success Criteria

✅ Users upload PDF/JPG/PNG files up to 50MB  
✅ Small files processed within 10 seconds  
✅ Large files processed within 5 minutes (with status updates)  
✅ Lab results extracted accurately (>90% accuracy for common tests)  
✅ Trends calculated correctly (multi-report comparisons)  
✅ Dashboard displays findings + trends + analysis  
✅ All errors show user-facing messages + retry capability  
✅ Frontend polling responsive (no dropped connections)  
✅ Mobile file upload works (camera/gallery)  

---

## Not in Scope (Deferred to Phase 3+)

- Real-time WebSocket updates (polling sufficient for MVP)
- Email notifications on completion
- Report sharing with doctors
- Advanced medical ontology matching
- Lab-vendor-specific parsing (hardcoded patterns only)
- Timeline charts and multi-month trend analysis (covered but minimal)
- AI-generated diet + doctor recommendations

