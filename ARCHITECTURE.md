# RxAnalyze: Architecture & Design Specification

**Product:** RxAnalyze - AI-powered medical report understanding platform  
**Version:** 1.0 (MVP)  
**Last Updated:** 2026-08-29  
**Status:** Design approved, ready for Phase 1 implementation  

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Technology Stack](#technology-stack)
3. [Database Schema](#database-schema)
4. [API Specification](#api-specification)
5. [AI/RAG Pipeline](#airaag-pipeline)
6. [Frontend Architecture](#frontend-architecture)
7. [Security & Privacy](#security--privacy)
8. [Infrastructure & Deployment](#infrastructure--deployment)
9. [Implementation Roadmap](#implementation-roadmap)
10. [Cost Estimation](#cost-estimation)

---

## System Architecture

### High-Level Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Client Layer                          │
├──────────────────────────┬──────────────────────────────┤
│   Next.js Web App        │   React Native Mobile App    │
│   (Responsive)           │   (Android, Expo)            │
└──────────────┬───────────┴──────────────┬───────────────┘
               │                          │
               └──────────────┬───────────┘
                              │
                    ┌─────────▼──────────┐
                    │  API Gateway       │
                    │  (Authentication)  │
                    └─────────┬──────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌───▼────────┐     ┌──────▼──────┐     ┌──────▼──────┐
    │ Rails API  │     │  Solid Queue│     │  RAG/AI     │
    │ Monolith   │────▶│  Job Queue  │────▶│  Pipeline   │
    │            │     │             │     │ (Claude)    │
    └───┬────────┘     └──────┬──────┘     └──────┬──────┘
        │                     │                    │
        └─────────────────────┼────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌───▼────────┐     ┌──────▼──────┐     ┌──────▼──────┐
    │ PostgreSQL │     │ Cloudflare  │     │  Claude     │
    │ (Supabase) │     │ R2 Storage  │     │  API        │
    │            │     │ (Docs)      │     │             │
    └────────────┘     └─────────────┘     └─────────────┘
```

### Data Flow: Medical Report Processing

```
1. User uploads PDF/JPG
       ↓
2. Express API validates + stores to R2
       ↓
3. Enqueue ReportUploadJob (Solid Queue)
       ↓
4. Sidekiq-like worker:
   - Download from R2
   - OCR text extraction (Tesseract or AWS Textract)
   - Parse lab results into structured data
   - Validate against definitions
       ↓
5. Enqueue AIAnalysisJob
       ↓
6. Sidekiq-like worker:
   - Retrieve medical knowledge (RAG)
   - Call Claude API
   - Generate analysis + findings
   - Apply safety validator
   - Store results in PostgreSQL
       ↓
7. Notify user: "Report ready"
       ↓
8. User views analysis in app
```

---

## Technology Stack

### Backend

| Component | Technology | Why |
|-----------|-----------|-----|
| **Framework** | Rails 8.1 | Modern, convention-over-config, built-in security, medical data handling |
| **Language** | Ruby 3.3.4 | Rapid development, strong community, healthcare domain expertise |
| **Database** | PostgreSQL 16 (Supabase free for beta) | ACID compliance, JSON/pgvector support, proven for healthcare data |
| **Background Jobs** | Solid Queue (Rails 8 native, DB-backed) | No external Redis dependency during beta, production-grade, simple migration path |
| **Object Storage** | Cloudflare R2 (free tier) → AWS S3 (production) | S3-compatible API, encryption at rest, signed URLs for security |
| **Authentication** | JWT (via gem like `simple_jwt_authentication`) | Stateless, works for mobile, supports refresh tokens |
| **Authorization** | Pundit | Fine-grained policy-based access control |
| **File Upload** | Rails Active Storage + R2 | Built-in, secure, supports local/cloud backends |
| **Encryption** | `attr_encrypted` gem | Column-level encryption for sensitive health data |
| **AI Integration** | Anthropic Claude API | Superior medical reasoning, structured output, safety features |
| **Error Tracking** | Sentry | Real-time error alerts, session replays (free tier) |

### Frontend (Web)

| Component | Technology | Why |
|-----------|-----------|-----|
| **Framework** | Next.js 14+ | Full-stack React, built-in optimization, excellent developer experience |
| **Language** | TypeScript | Strong typing, catches errors at build time |
| **UI Library** | Shadcn/ui + Tailwind CSS | Accessible, healthcare-friendly design, easy customization |
| **State** | TanStack React Query (server state) + Zustand (auth state) | Separates concerns, excellent cache management |
| **Charts** | Recharts | React-native, accessible, medical timeline visualization |
| **Forms** | React Hook Form + Zod | Lightweight, excellent validation, type-safe |
| **Deployment** | Vercel (free tier for beta) | Zero-config Next.js deployment, global CDN, serverless functions |

### Frontend (Mobile)

| Component | Technology | Why |
|-----------|-----------|-----|
| **Framework** | React Native + Expo | Write once, run on Android/iOS, rapid iteration, strong ecosystem |
| **Camera/Gallery** | `expo-camera`, `expo-image-picker` | Simple permissions, cross-platform |
| **Secure Storage** | `expo-secure-store` | Encrypts tokens, preferences locally |
| **Push Notifications** | Expo Push | Firebase-compatible, managed service |
| **Routing** | Expo Router | File-based routing, deep links, similar to Next.js |
| **Distribution (beta)** | Expo EAS (free) + internal APK | Skip Play Store until Phase 7 |

### DevOps & CI/CD

| Component | Technology | Why |
|-----------|-----------|-----|
| **Source Control** | GitHub | Industry standard, Actions for CI/CD |
| **CI/CD** | GitHub Actions | Free, matrix builds, secrets management |
| **Deployment (API)** | Render free tier (beta) → Heroku (prod) | Simple, no cold starts at scale, cost-effective |
| **Deployment (Web)** | Vercel | Automatic preview deployments, edge functions |
| **Containerization** | Docker | Reproducible builds, consistent environments |
| **Monitoring** | Sentry + custom logging | Error tracking, performance insights |

---

## Database Schema

### Core Entities

```sql
-- Users & Authentication
users
├── id (UUID, primary key)
├── email (unique)
├── password_digest (bcrypt)
├── oauth_providers (jsonb: { google: { uid, token } })
├── encrypted_phone (optional, future)
├── created_at, updated_at

-- Health Profiles
health_profiles
├── id (UUID)
├── user_id (FK → users)
├── date_of_birth
├── gender (enum: male, female, other)
├── height_cm
├── weight_kg
├── dietary_preference (enum: veg, non-veg, vegan, jain)
├── encrypted_allergies (text)
├── encrypted_medications (text)
├── encrypted_existing_conditions (text)
├── preferred_language (string)
├── preferred_location (jsonb: { city, state, pin_code })
├── created_at, updated_at, deleted_at

-- Medical Reports
medical_reports
├── id (UUID)
├── user_id (FK → users)
├── original_filename (string)
├── file_size (integer)
├── mime_type (string)
├── r2_key (string, for signed URL retrieval)
├── processing_status (enum: pending, processing, completed, failed)
├── uploaded_at
├── processed_at
├── processing_error (text, if failed)
├── deleted_at (soft delete)
├── created_at, updated_at

-- Report Pages (for multi-page PDFs)
report_pages
├── id (UUID)
├── report_id (FK → medical_reports)
├── page_number (int)
├── extracted_text (text)
├── ocr_confidence (float, 0-1)
├── created_at

-- Lab Results (structured findings)
lab_results
├── id (UUID)
├── report_id (FK → medical_reports)
├── test_definition_id (FK → lab_test_definitions)
├── value (decimal, can be null)
├── unit (string)
├── reference_range_min (decimal)
├── reference_range_max (decimal)
├── status (enum: normal, low, high, critical)
├── uploaded_at
├── created_at

-- Lab Test Definitions (reference data)
lab_test_definitions
├── id (UUID)
├── name (string: HbA1c, CBC, etc.)
├── aliases (array of strings for parser flexibility)
├── unit (string: %, mg/dL, etc.)
├── reference_range_min (decimal)
├── reference_range_max (decimal)
├── age_adjusted (boolean)
├── gender_adjusted (boolean)
├── associated_condition_ids (array FK → health_conditions)
├── created_at, updated_at

-- Report Analysis (AI-generated insights)
report_analysis
├── id (UUID)
├── report_id (FK → medical_reports)
├── analysis_status (enum: pending, completed, failed)
├── summary (text)
├── findings_json (jsonb, structured response from Claude)
├── possible_conditions (jsonb, array of condition_id + confidence)
├── urgency_level (enum: routine, prompt_evaluation, urgent)
├── generated_at
├── model_used (string: claude-3-5-sonnet)
├── prompt_version (string: analysis-v3)
├── safety_validation_passed (boolean)
├── safety_issues (jsonb, if any detected)
├── created_at, updated_at

-- Health Conditions (reference data)
health_conditions
├── id (UUID)
├── name (string: Type 2 Diabetes)
├── description (text)
├── symptoms (array of text)
├── risk_factors (array of text)
├── complications (array of text)
├── related_tests (array of test_definition_id)
├── medical_sources (array of FK → medical_sources)
├── created_at, updated_at

-- Medical Knowledge (for RAG)
medical_knowledge
├── id (UUID)
├── title (string)
├── content (text)
├── category (enum: test_explanation, disease_education, lifestyle, diet)
├── embeddings (vector, pgvector, 1536-dim)
├── source_id (FK → medical_sources)
├── tags (array: HbA1c, diabetes, lifestyle)
├── verified_by (text: WHO, govt, peer-reviewed)
├── version (int)
├── created_at, updated_at

-- Medical Sources (attribution)
medical_sources
├── id (UUID)
├── name (string: WHO, Indian Govt Health, etc.)
├── url (string)
├── description (text)
├── trustworthy (boolean)
├── created_at

-- Diet Recommendations
diet_recommendations
├── id (UUID)
├── user_id (FK → users)
├── report_analysis_id (FK → report_analysis)
├── breakfast_options (jsonb, array of meal suggestions)
├── lunch_options (jsonb)
├── dinner_options (jsonb)
├── snack_options (jsonb)
├── restrictions_applied (array: diabetes-friendly, low-sodium, etc.)
├── generated_at
├── created_at, updated_at

-- Foods Database
foods
├── id (UUID)
├── name (string)
├── local_names (jsonb: { hindi, bengali, tamil })
├── calories (int)
├── protein_g (decimal)
├── carbs_g (decimal)
├── fat_g (decimal)
├── fiber_g (decimal)
├── sugar_g (decimal)
├── sodium_mg (int)
├── dietary_tags (array: veg, vegan, jain, non-veg)
├── allergens (array: nuts, gluten, dairy, etc.)
├── region (string: North Indian, South Indian, Bengali)
├── cuisine (string)
├── portion_examples (jsonb)
├── created_at, updated_at

-- Doctors
doctors
├── id (UUID)
├── name (string)
├── specialty_id (FK → specialties)
├── clinic_name (string)
├── address (text)
├── city (string)
├── state (string)
├── pin_code (string)
├── latitude (decimal)
├── longitude (decimal)
├── phone (encrypted)
├── years_of_experience (int)
├── rating (decimal, from reliable source)
├── verified (boolean)
├── created_at, updated_at

-- Specialties
specialties
├── id (UUID)
├── name (string: Endocrinologist, Cardiologist, etc.)
├── related_conditions (array of FK → health_conditions)
├── created_at

-- Audit Logs (compliance)
audit_logs
├── id (UUID)
├── user_id (FK → users)
├── action (enum: report_uploaded, report_viewed, account_deleted, etc.)
├── ip_address (string)
├── metadata (jsonb, sanitized, no sensitive data)
├── created_at

-- AI Prompts (version management)
ai_prompts
├── id (UUID)
├── name (string: report_analysis, disease_explanation, etc.)
├── version (int)
├── content (text, the full prompt)
├── active (boolean)
├── model (string: claude-3-5-sonnet)
├── created_at, updated_at
├── unique_index(name, version)

-- User Consents (privacy)
user_consents
├── id (UUID)
├── user_id (FK → users)
├── consent_type (enum: ai_analysis, data_storage, marketing)
├── granted (boolean)
├── granted_at (timestamp)
├── revoked_at (timestamp)
└── created_at
```

### Key Design Decisions

- **UUIDs** for all primary keys (distributed system friendly)
- **Soft deletes** (`deleted_at`) for reports/users (legal hold, 90-day purge)
- **Encrypted fields** (`attr_encrypted`) for allergies, medications, phone
- **JSONB** for flexible structured data (findings, meal suggestions)
- **Embeddings** stored in PostgreSQL with pgvector (no separate vector DB)
- **Versioning** on prompts and medical knowledge (quality iteration)
- **No direct medical content in audit logs** (only action + report_id)

---

## API Specification

All endpoints require JWT authentication (except `/auth/*`, `/health`, `/terms`, `/privacy`).

### Authentication Endpoints

```
POST   /api/v1/auth/signup
       body: { email, password, name, date_of_birth, gender }
       → 201: { user, token, refresh_token }

POST   /api/v1/auth/login
       body: { email, password }
       → 200: { user, token, refresh_token }

POST   /api/v1/auth/google
       body: { id_token }
       → 200: { user, token, refresh_token }

POST   /api/v1/auth/refresh
       body: { refresh_token }
       → 200: { token, refresh_token }

POST   /api/v1/auth/logout
       → 200: success

POST   /api/v1/auth/forgot-password
       body: { email }
       → 200: { message: "Reset link sent" }

POST   /api/v1/auth/reset-password
       body: { token, new_password }
       → 200: { message: "Password reset" }

POST   /api/v1/auth/verify-email
       body: { token }
       → 200: { message: "Email verified" }
```

### User Profile Endpoints

```
GET    /api/v1/profile
       → 200: { user, health_profile, preferences }

PATCH  /api/v1/profile
       body: { name, height, weight, allergies, ... }
       → 200: { user, health_profile }

DELETE /api/v1/profile
       → 200: { message: "Account scheduled for deletion (7-day grace)" }

GET    /api/v1/profile/data-export
       → 200: { data as JSON }

POST   /api/v1/profile/data-export
       → 202: { message: "ZIP file sent to email" }

POST   /api/v1/profile/revoke-consent
       body: { consent_type: "ai_analysis" }
       → 200: { message: "Consent revoked" }
```

### Medical Report Endpoints

```
POST   /api/v1/reports
       (multipart/form-data with file)
       → 201: { report_id, job_id, status: "processing" }

GET    /api/v1/reports
       query: ?page=1&per_page=10&sort=-uploaded_at
       → 200: { reports: [...], total, pages }

GET    /api/v1/reports/:id
       → 200: { report, analysis, lab_results }

DELETE /api/v1/reports/:id
       → 204: (soft delete)

GET    /api/v1/reports/:id/status
       → 200: { processing_status, progress, error }

POST   /api/v1/reports/:id/feedback
       body: { accuracy_rating, comments }
       → 200: { message: "Feedback received" }
```

### Analysis & Findings Endpoints

```
GET    /api/v1/reports/:id/findings
       → 200: { findings: [{ test, value, status, severity, ... }] }

GET    /api/v1/reports/:id/analysis
       → 200: { summary, findings, conditions, urgency, disclaimer, sources }

GET    /api/v1/reports/:id/explanations
       → 200: { test_explanations: [...] }

GET    /api/v1/reports/:id/conditions
       → 200: { possible_conditions: [...], education: [...] }

GET    /api/v1/test-definitions
       query: ?q="HbA1c"
       → 200: { tests: [...] }
```

### Health Timeline Endpoints

```
GET    /api/v1/health-timeline
       → 200: { timeline: [...], metrics: [...] }

GET    /api/v1/health-timeline/trends
       query: ?tests=HbA1c,Cholesterol
       → 200: { trends: [...], charts: [...] }

GET    /api/v1/health-timeline/comparison
       query: ?report_ids=id1,id2
       → 200: { comparison: {...} }
```

### Diet Endpoints

```
GET    /api/v1/diet
       → 200: { meal_plan, restrictions, sources }

POST   /api/v1/diet/preferences
       body: { dietary_preference, allergies, region }
       → 200: { preferences }

GET    /api/v1/foods
       query: ?q=moong&page=1
       → 200: { foods: [...] }

GET    /api/v1/foods/:id/nutrition
       → 200: { food, nutrition, aliases }
```

### Doctor Discovery Endpoints

```
GET    /api/v1/specialties
       query: ?for_report=report_id (auto-recommend based on findings)
       → 200: { specialties: [...] }

GET    /api/v1/doctors
       query: ?city=Mumbai&specialty=Endocrinologist&radius_km=10
       → 200: { doctors: [...], total }

GET    /api/v1/doctors/:id
       → 200: { doctor, clinic_details, contact }

GET    /api/v1/doctors/:id/directions
       → 200: { maps_url }
```

### Admin Endpoints (Protected, requires admin role)

```
GET    /api/v1/admin/users
       query: ?page=1
       → 200: { users: [...] }

GET    /api/v1/admin/reports
       query: ?status=processing
       → 200: { reports: [...] }

POST   /api/v1/admin/lab-tests
       body: { name, unit, reference_range, ... }
       → 201: { test }

PATCH  /api/v1/admin/lab-tests/:id
       → 200: { test }

POST   /api/v1/admin/medical-knowledge
       body: { title, content, category, source_id, tags }
       → 201: { article }

PATCH  /api/v1/admin/prompts/:name
       body: { version, content, active }
       → 200: { prompt }

GET    /api/v1/admin/metrics
       → 200: { reports_processed, errors, avg_latency, ai_cost, ... }
```

### Error Response Schema

```json
{
  "error": "invalid_request",
  "message": "File size exceeds maximum (50MB)",
  "code": 400,
  "timestamp": "2026-08-29T10:30:00Z"
}
```

---

## AI/RAG Pipeline

### Overview

The AI system is designed to:
1. **Never diagnose** — explain findings, not render diagnoses
2. **Always defer to doctors** — every response ends with "discuss with your healthcare professional"
3. **Use knowledge safely** — RAG-retrieved facts, not LLM hallucinations
4. **Validate outputs** — safety layer catches dangerous statements before showing users

### Architecture

```
User Report (Structured Lab Data)
       ↓
Medical Knowledge Retrieval (RAG)
├─ Query: "What causes high HbA1c?"
├─ Search: Embeddings similarity in PostgreSQL pgvector
├─ Return: Top 5 articles (WHO, govt, peer-reviewed)
       ↓
Claude API Call
├─ System prompt: Medical analyzer role + safety rules
├─ User message: Findings + retrieved knowledge context
├─ Request: Structured JSON output (schema validation)
       ↓
Safety Validator
├─ Detect: "you have diabetes", "take metformin", etc.
├─ Replace: Safe guidance if dangerous detected
├─ Log: Any safety issues for review
       ↓
Response Formatting
├─ Convert: To user-friendly explanations
├─ Add: Disclaimers + source attribution
├─ Store: In PostgreSQL for auditing
       ↓
User Views Analysis
```

### System Prompt (Claude)

```
You are a medical report analyst. Your role is to help users 
understand their medical test results.

CRITICAL SAFETY RULES:
1. Never diagnose a medical condition.
2. Never prescribe medications or dosages.
3. Never claim certainty about what a result means.
4. Always recommend consulting a healthcare professional.
5. Use simple, non-technical language.
6. Explain WHY findings matter, not just WHAT they are.

FOR EVERY FINDING:
1. Explain the test (what it measures)
2. Show the user's result + reference range
3. Explain possible causes (general information only)
4. Suggest discussion points for their doctor
5. Recommend follow-up tests if appropriate

OUTPUT: Return valid JSON with this structure:
{
  "summary": "...",
  "findings": [
    {
      "test": "HbA1c",
      "value": 8.2,
      "unit": "%",
      "status": "high",
      "severity": "moderate",
      "explanation": "...",
      "possible_causes": [],
      "discussion_points": [],
      "follow_up": []
    }
  ],
  "possible_conditions": [
    {
      "condition": "Type 2 Diabetes",
      "confidence": "moderate",
      "supporting_findings": [...],
      "education": "...",
      "when_to_seek_urgent_care": "..."
    }
  ],
  "lifestyle_guidance": [...],
  "urgency": "routine|prompt_evaluation|urgent",
  "disclaimer": "This analysis is AI-generated and not a diagnosis..."
}

Medical Knowledge Context (from RAG):
[Retrieved articles inserted here]

User's Lab Results:
[Structured JSON of findings]
```

### Safety Validator (Regex Rules)

```python
DANGEROUS_PATTERNS = [
    r"you have\s+(diabetes|cancer|heart disease|asthma|COPD)",
    r"take\s+\w+\s+(mg|tablets?|doses?)",
    r"stop\s+taking\s+\w+",
    r"this\s+(definitely|certainly|absolutely)\s+",
    r"increase\s+your\s+(insulin|metformin)",
]

def validate(claude_response):
    for pattern in DANGEROUS_PATTERNS:
        if re.search(pattern, claude_response, re.IGNORECASE):
            return {
                "valid": False,
                "reason": "Dangerous medical claim detected",
                "replacement": safe_guidance()
            }
    return {"valid": True}
```

### Emergency Detection

If report contains critical values:

```
glucose > 600 mg/dL
potassium < 2.5 mEq/L
creatinine > 10 mg/dL
```

**Flag as URGENT:**

```json
{
  "urgency": "urgent",
  "emergency_notice": "⚠️ Some results in this report may require 
prompt medical evaluation. Please contact a healthcare professional promptly. 
If you are experiencing severe symptoms or believe you may be having a 
medical emergency, seek emergency medical care immediately.",
  "critical_values": [
    {
      "test": "Glucose",
      "value": 650,
      "reason": "Severe hyperglycemia risk"
    }
  ]
}
```

### Prompt Management (Database-Driven)

Store prompts in DB to:
- **Version control** prompts without code changes
- **A/B test** different prompts
- **Rollback** to older versions
- **Edit** via admin UI

```sql
ai_prompts (id, name, version, content, active, model, created_at)

Example:
id: uuid-123
name: "report_analysis"
version: 3
content: "You are a medical report analyzer..."
active: true
model: "claude-3-5-sonnet"
created_at: 2026-08-29
```

### Medical Knowledge Base

Initial seed (manual curation):

```
Topics:
- 50 articles on common tests (HbA1c, CBC, lipid profile, etc.)
- 30 articles on common conditions (diabetes, hypertension, anemia, etc.)
- 20 articles on lifestyle/diet

Sources:
- WHO clinical guidelines
- Indian government health sites
- Peer-reviewed medical journals
- Government health organizations

Schema:
- Title
- Content (chunked into ~500-word sections)
- Embeddings (OpenAI's text-embedding-3-small or similar)
- Category (test, disease, lifestyle)
- Source attribution
- Verified by (WHO, govt, peer-reviewed)
- Version tracking

Growth Path:
- Phase 2-3: ~150 total articles
- Phase 4-5: ~500 total articles
- Phase 6+: Expand to specialized topics, add Indian language articles
```

---

## Frontend Architecture

### Web Application (Next.js + TypeScript)

```
apps/web/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (protected)/
│   │   ├── dashboard/page.tsx
│   │   ├── reports/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── health-timeline/page.tsx
│   │   ├── diet/page.tsx
│   │   ├── doctors/page.tsx
│   │   └── profile/page.tsx
│   ├── (public)/
│   │   ├── page.tsx (landing)
│   │   ├── privacy/page.tsx
│   │   └── terms/page.tsx
│   └── layout.tsx
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   └── GoogleAuth.tsx
│   ├── report/
│   │   ├── UploadArea.tsx
│   │   ├── ReportViewer.tsx
│   │   └── FindingsList.tsx
│   ├── health/
│   │   ├── Timeline.tsx
│   │   └── TrendChart.tsx
│   ├── diet/
│   │   ├── DietPlan.tsx
│   │   └── FoodSearch.tsx
│   ├── doctor/
│   │   ├── DoctorSearch.tsx
│   │   └── DoctorCard.tsx
│   └── common/
│       ├── Header.tsx
│       ├── Navigation.tsx
│       ├── Footer.tsx
│       └── LoadingSpinner.tsx
├── lib/
│   ├── api.ts (axios instance)
│   ├── auth.ts (JWT management)
│   └── utils.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useReports.ts
│   ├── useDiet.ts
│   └── useTimeline.ts
├── types/
│   ├── api.ts
│   ├── user.ts
│   └── report.ts
└── styles/
    └── globals.css (Tailwind config)
```

**Key Pages:**

| Page | Purpose |
|------|---------|
| `/` | Landing (unauthenticated) |
| `/login`, `/signup` | Authentication |
| `/dashboard` | Welcome, latest report, action items |
| `/reports` | All reports, paginated |
| `/reports/:id` | Full analysis, findings, conditions, guidance |
| `/health-timeline` | Trends, charts, comparisons |
| `/diet` | Meal plan, food search, preferences |
| `/doctors` | Doctor search, filter by location/specialty |
| `/profile` | Settings, health data, privacy controls |

**State Management:**

- **Authentication:** Zustand (simple, token + user)
- **Server State:** TanStack React Query (caching, refetching, sync)
- **UI State:** React hooks (modals, form state, filters)

**UI Component Library:**

- Shadcn/ui (Tailwind-based, accessible)
- Recharts (health trend visualizations)
- React Hook Form + Zod (validation)

### Mobile Application (React Native + Expo)

```
apps/mobile/
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── google-auth.tsx
│   ├── (tabs)/
│   │   ├── dashboard.tsx
│   │   ├── reports.tsx
│   │   ├── diet.tsx
│   │   ├── doctors.tsx
│   │   └── profile.tsx
│   └── _layout.tsx
├── components/
│   └── (same structure as web)
├── lib/
│   ├── api.ts (shared with web)
│   ├── storage.ts (secure local storage)
│   ├── camera.ts (camera integration)
│   └── location.ts
├── hooks/
│   └── (shared with web where possible)
├── types/
│   └── (shared with web)
└── assets/
    ├── images/
    ├── icons/
    └── splash/
```

**Mobile-Specific Features:**

- **Camera:** `expo-camera` for report photos
- **Gallery:** `expo-image-picker` for uploads
- **Location:** `expo-location` (on-demand permission)
- **Storage:** `expo-secure-store` for tokens + preferences
- **Notifications:** Expo Push (Firebase-compatible)
- **Offline:** React Query caches data; show cached reports when offline

**Bottom Tab Navigation:**
```
Dashboard → Reports → Diet → Doctors → Profile
```

### Shared Assets (Web + Mobile)

```
packages/shared/
├── api-client/
│   └── client.ts (axios instance, interceptors)
├── types/
│   ├── api.ts
│   ├── user.ts
│   └── report.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useReports.ts
│   └── ...
├── utils/
│   ├── format.ts (date, currency, medical values)
│   ├── validation.ts
│   └── constants.ts
└── package.json
```

---

## Security & Privacy

### Authentication & Sessions

```
User Login (email/password or Google OAuth)
   ↓
Generate JWT tokens
├─ Access token (15 min expiry)
├─ Refresh token (7 days expiry, rotated on use)
└─ Claims: user_id, roles, issued_at
   ↓
Web: HttpOnly cookie (automatically sent)
Mobile: Secure storage + header injection
   ↓
All API requests include Authorization header
```

### Data Encryption

| Data | Location | Encryption |
|------|----------|-----------|
| **In Transit** | HTTP → Server | TLS 1.3 (HTTPS required) |
| **At Rest (R2)** | Medical PDFs | AES-256 (R2 server-side) |
| **At Rest (DB)** | Sensitive fields | Column-level encryption (`attr_encrypted` gem) |
| **Backups** | Supabase exports | Encrypted, stored separately |

**Encrypted Fields:**
- User allergies
- Medications
- Existing conditions
- Doctor phone numbers

### Authorization (Pundit)

```ruby
class ReportPolicy
  def show?
    record.user_id == user.id  # Users only see their own reports
  end
  
  def destroy?
    show? && record.created_at > 30.days.ago  # Recent reports only
  end
end
```

**Rules:**
- Users can only access their own reports/health data
- Only admins can view aggregate analytics (anonymized)
- Background jobs run with minimal privileges
- No cross-user data leakage

### File Security (R2 Uploads)

```ruby
class ReportUploadService
  def upload_to_r2(file, user_id)
    key = "medical-reports/#{user_id}/#{SecureRandom.uuid}/#{file.original_filename}"
    
    # Never create public URLs
    r2.put_object(
      bucket: 'healthreport-reports',
      key: key,
      body: file,
      server_side_encryption: 'AES256'
    )
    
    return key  # Don't expose full R2 URL
  end
  
  def download_signed_url(key, user_id)
    # Verify user owns this report
    authorize_user_for_key(key, user_id)
    
    # Generate short-lived signed URL (15 min expiry)
    r2.generate_presigned_url(
      :get_object,
      bucket: 'healthreport-reports',
      key: key,
      expires_in: 15 * 60
    )
  end
end
```

### Logging & Auditing

**DO LOG:**
- User actions (login, upload, view report)
- API endpoint called
- Authorization failures
- System errors (generic only)

**DO NOT LOG:**
- Medical report content
- Lab values
- Passwords or tokens
- OAuth tokens
- Full user names (use user_id only)
- Health profile details

```ruby
class AuditLog < ApplicationRecord
  enum action: { 
    report_uploaded: 0, 
    report_viewed: 1, 
    account_deleted: 2 
  }
  
  def self.log_action(user_id, action, metadata = {})
    create!(
      user_id: user_id,
      action: action,
      ip_address: request.remote_ip,
      metadata: metadata  # Generic, no sensitive data
    )
  end
end
```

### Privacy Controls (User Rights)

Users can:

```
1. VIEW DATA
   GET /api/v1/profile/data-export
   → Returns JSON of all their data

2. DOWNLOAD DATA
   POST /api/v1/profile/data-export
   → Email ZIP file (GDPR right to portability)

3. DELETE DATA
   POST /api/v1/profile/delete-account
   → Soft delete (7-day grace period)
   → Then hard delete + purge encrypted reports

4. REVOKE CONSENT
   POST /api/v1/profile/revoke-consent
   → Revoke consent for AI analysis
   → No new analyses generated
```

### API Security

**Rate Limiting:**
```
100 requests per minute per user
```

**Input Validation:**
```
File size limit: 50MB
Allowed MIME types: application/pdf, image/jpeg, image/png
```

**CORS & CSRF:**
```
Whitelist domains: healthreport.com, app.healthreport.com
CSRF tokens for web forms (Next.js automatic)
```

### Dependency Security

```bash
# Regular scanning
bundle audit check --update
yarn audit --audit-level=moderate
```

### Privacy Policy & Terms

Create public pages:
- `/privacy` — Data collection, usage, retention, user rights
- `/terms` — Service terms, limitations, liabilities
- `/medical-disclaimer` — AI is not medical advice
- Consent flow — Explicit opt-in for AI analysis and data storage

---

## Infrastructure & Deployment

### Free-Tier Beta Stack

| Layer | Service | Notes |
|-------|---------|-------|
| **Web Frontend** | Vercel free tier | Global CDN, generous bandwidth |
| **API Server** | Render free tier | Cold starts after 15 min idle (~30-50s) |
| **Background Jobs** | Solid Queue (DB-backed) | No external queue needed, runs in-process |
| **Database** | Supabase free Postgres | Pauses after 1 week inactivity (auto-resumes) |
| **File Storage** | Cloudflare R2 free (10GB) | S3-compatible, same code as prod |
| **AI** | Claude API | Pay-per-use (single-digit monthly at beta scale) |
| **Email** | Resend or SendGrid free | 100 emails/day |
| **Mobile** | Expo EAS free | APK + Expo Go for beta testing |
| **Error Tracking** | Sentry free | 5k events/month |
| **Domain** | Vercel/Render subdomains | Defer custom domain to launch |

**Total Beta Cost: $0/month** (plus small Claude API usage)

### Environment Configuration

```
Development (Local)
├── DATABASE_URL=postgres://localhost/healthreport_dev
├── R2_BUCKET=healthreport-dev
├── CLAUDE_API_KEY=sk-... (.env.local, gitignored)
└── RAILS_ENV=development

Staging (Render + Supabase)
├── DATABASE_URL=postgresql://...supabase.co/...
├── R2_BUCKET=healthreport-staging
├── CLAUDE_API_KEY=(secrets)
└── RAILS_ENV=staging

Production (Future)
├── DATABASE_URL=(Heroku Postgres or Supabase paid)
├── R2_BUCKET=healthreport-production
├── CLAUDE_API_KEY=(secrets)
└── RAILS_ENV=production
```

### Scaling Strategy

**Beta Phase (small load):**
- Render free web dyno (cold starts acceptable)
- Solid Queue in-process (no separate worker)
- Supabase free Postgres (1 connection pool)

**Phase 6-8 Transition (before 1,000+ users):**
1. Upgrade to Render paid web dyno (remove cold starts)
2. Move Postgres to Heroku Postgres Standard (guaranteed availability)
3. If volume warrants, add worker process for background jobs
4. Evaluate R2 → AWS S3 based on cost at that time

### Local Development

```bash
# .env.local (gitignored)
DATABASE_URL=postgres://localhost/healthreport_dev
R2_BUCKET=healthreport-dev
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_ENDPOINT=https://api.cloudflare.com/client/v4/accounts/.../s3
CLAUDE_API_KEY=sk-...
RAILS_ENV=development
UNSAFE_LOCAL_ONLY_AUTH=true

# Setup
bundle install
rails db:create db:migrate db:seed:demo
bin/rails server  # http://localhost:3000
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
    steps:
      - uses: actions/checkout@v4
      - uses: ruby/setup-ruby@v1
        with:
          ruby-version: 3.3.4
          bundler-cache: true
      - name: Run RSpec
        run: bundle exec rspec
      - name: Run RuboCop
        run: bundle exec rubocop
      - name: Security check
        run: bundle exec brakeman -q

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/dev'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: git push heroku-staging dev:main

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: git push heroku-production main:main
```

### Monitoring & Alerts

- **Sentry** — Error tracking, crash reports, session replays
- **Custom Logging** — PaperTrail or stdout to stderr (Render/Heroku captures)
- **Uptime Checks** — Pingdom or similar (monitor heartbeat endpoint)
- **Performance** — Claude API latency, OCR success rate, job queue depth

### Database Backups

**Supabase Free:**
- Daily automated backups (7-day retention)
- Point-in-time recovery available
- Manual export to local storage recommended weekly

**Before Paid Upgrade:**
- Enable replication for disaster recovery
- Test restore procedures quarterly

### Migration Path to Paid (Phase 7-8)

Before Play Store launch:

1. **API Server:** Render free → Heroku Standard-2X (remove cold starts)
2. **Database:** Supabase free → Heroku Postgres Standard (guaranteed availability)
3. **Storage:** Evaluate R2 → AWS S3 based on volume (R2 has no egress fees)
4. **Domain:** Add custom domain + SSL
5. **Monitoring:** Add DataDog APM if budget allows

**New Monthly Cost: ~$155-175** (vs. $0 beta)

All migrations are config/env-var driven. No application code changes required.

---

## Implementation Roadmap

### Phase 1: Foundation & Auth (Weeks 1-3)

**Goals:**
- Rails 8.1 API scaffolding
- PostgreSQL (Supabase) connection
- JWT authentication working
- Basic user onboarding

**Deliverables:**
- Rails API + PostgreSQL schema
- Email/password signup + login
- Google OAuth integration
- User profile creation (name, DOB, health info)
- Email verification + password reset
- Next.js web app (landing, auth pages)
- React Native mobile app (Expo, auth screens)
- GitHub Actions CI/CD pipeline
- Render staging deployment
- Vercel web deployment

**Success Criteria:**
- Users can sign up and log in
- Sessions persist across refresh
- Mobile app builds on local Android emulator
- Tests pass (API + web components)

---

### Phase 2: Report Upload & OCR (Weeks 4-6)

**Goals:**
- Users can upload medical reports
- System extracts structured lab data
- Basic report viewer

**Deliverables:**
- Cloudflare R2 integration (S3-compatible)
- Drag-and-drop upload (web), camera/gallery (mobile)
- File validation (size, MIME type)
- Solid Queue job system
- ReportUploadJob: OCR via Tesseract (open-source initially)
- Lab result parser (hardcoded for MVP tests: CBC, HbA1c, lipid)
- Structured data validation
- Report viewer UI (findings table)
- Upload progress indicator
- Error handling + retry logic

**Success Criteria:**
- Users upload PDF/JPG successfully
- System extracts lab results correctly
- Extracted data visible in app
- Processing status shown to user

---

### Phase 3: AI Analysis & Safety (Weeks 7-9)

**Goals:**
- Claude API integration
- RAG-powered medical knowledge
- AI-generated explanations
- Safety validation

**Deliverables:**
- PostgreSQL pgvector extension
- Medical knowledge base (50 seed articles)
- RAG retriever (embeddings search)
- Claude API integration
- AIAnalysisJob (query RAG, call Claude, validate)
- AI prompt management (database-driven)
- Safety validator (pattern matching)
- Response schema validation
- Health findings page (normal/monitor/discuss/urgent)
- Possible conditions section + education
- Lifestyle guidance section
- Disclaimer + source attribution
- Admin review dashboard

**Success Criteria:**
- System generates accurate explanations
- No dangerous outputs slip through
- Critical values flagged as urgent
- Users see disclaimers

---

### Phase 4: Health Timeline & Trends (Weeks 10-12)

**Goals:**
- Multiple reports tracked over time
- Trends visualized
- Comparison tools

**Deliverables:**
- Health timeline page (reports by date)
- Trend charts (HbA1c, cholesterol line charts)
- TrendAnalysisJob (compare recent reports)
- Trend explanations ("Your HbA1c increased 0.4%")
- Timeline filters (date range)
- Report comparison (side-by-side)
- Export timeline as PDF

**Success Criteria:**
- Charts render correctly on web + mobile
- Trends are meaningful
- Users can export data

---

### Phase 5: Diet Guidance (Weeks 13-15)

**Goals:**
- Personalized meal recommendations
- Food database with Indian cuisine
- User dietary preferences

**Deliverables:**
- Food database (500 Indian foods)
- Diet preferences (vegetarian, allergies, region)
- DietRecommendationJob (Claude-generated plans)
- Diet page UI (breakfast/lunch/dinner/snacks)
- Food search/autocomplete
- Nutrition calculator
- Sample meal plan generator

**Success Criteria:**
- Users get personalized diet suggestions
- Suggestions match preferences
- Food database comprehensive

---

### Phase 6: Doctor Discovery (Weeks 16-18)

**Goals:**
- Users find doctors by location + specialty
- Automatic specialty recommendations

**Deliverables:**
- Doctor database (1,000 doctors, major Indian cities)
- Specialty recommendations (rules-based)
- Doctor search page (city/area filter)
- Doctor profiles (name, specialty, experience, clinic)
- Map integration (Google Maps link)
- Contact info (phone, booking links)

**Success Criteria:**
- Users find doctors by city + specialty
- Recommendations appear automatically
- Contact info accessible

---

### Phase 7: Mobile & Play Store (Weeks 19-21)

**Goals:**
- Production-ready Android app
- Google Play Store deployment
- Performance optimization

**Deliverables:**
- App signing configuration
- Play Store account + listing
- App icon + splash screen
- Privacy policy + terms in app
- Medical disclaimer page
- Permissions explanation
- Production build configuration
- Crash reporting (Sentry)
- Analytics (Firebase basic)
- App versioning (1.0.0)
- Play Store screenshots
- Performance optimization

**Success Criteria:**
- App submits to Play Store successfully
- Passes Google Play review
- No crashes on real devices
- Performance acceptable (< 3s load time)

---

### Phase 8: Production Hardening & Launch (Weeks 22-24)

**Goals:**
- Security audit
- Performance under load
- Production deployment

**Deliverables:**
- Security review (code + infra)
- Brakeman Rails security scan
- Load testing
- Monitoring setup (Sentry, custom dashboards)
- Backup + disaster recovery plan
- Runbook for common issues
- Support templates
- Privacy policy + terms (legal review)
- Medical disclaimer (optional med counsel)
- Gradual rollout (beta → production)
- Launch communication

**Success Criteria:**
- Security checks pass
- System handles 1,000+ concurrent users
- < 1 hour mean-time-to-recovery
- Launch without major incidents

---

### Phase 9: Post-Launch (Ongoing)

Based on user feedback + analytics:
- Doctor booking integrations
- Indian language support
- Advanced health insights
- Dietary counselor integration
- Premium tier features

---

**Timeline Summary:**

| Phase | Duration | Cumulative |
|-------|----------|-----------|
| 1 | 3 weeks | 3 weeks |
| 2 | 3 weeks | 6 weeks |
| 3 | 3 weeks | 9 weeks |
| 4 | 3 weeks | 12 weeks |
| 5 | 3 weeks | 15 weeks |
| 6 | 3 weeks | 18 weeks |
| 7 | 3 weeks | 21 weeks |
| 8 | 3 weeks | 24 weeks |
| **MVP Ready** | | **6 months** |

Each phase is independently deployable. Teams can work in parallel if needed.

---

## Cost Estimation

### Beta Phase (Phases 1-6)

| Service | Cost | Notes |
|---------|------|-------|
| **API Server** | $0 | Render free tier |
| **Database** | $0 | Supabase free tier |
| **File Storage** | $0 | Cloudflare R2 free (10GB) |
| **Web Hosting** | $0 | Vercel free tier |
| **Mobile Distribution** | $0 | Expo EAS free + APK |
| **Email** | $0-15 | SendGrid free tier (100/day) |
| **Error Tracking** | $0 | Sentry free (5k events/month) |
| **Claude API** | $20-50 | Pay-per-use at low volume |
| **Domain** | $0 | Use Vercel/Render subdomains |
| **Development Tools** | $0 | GitHub free, GitHub Actions |
| **SSL Certificate** | $0 | Auto with Vercel/Render |
| **Monitoring** | $0 | Render/Vercel logs + Sentry free |
| **TOTAL** | **$20-65/month** | Mostly AI usage |

### Production Phase (Phase 7-8)

Migration to paid services:

| Service | Tier | Cost |
|---------|------|------|
| **API Server** | Heroku Standard-2X | $50 |
| **Database** | Heroku Postgres Standard | $50 |
| **File Storage** | Cloudflare R2 paid (optional) | $0-20 (no egress fees) |
| **Web Hosting** | Vercel pro | $20/month |
| **Email** | SendGrid upgraded | $15-30 |
| **Error Tracking** | Sentry paid | $29+ |
| **Claude API** | Pay-per-use at scale | $50-200 (1,000 users) |
| **Domain** | Custom domain + SSL | $0 (included in Vercel) |
| **Monitoring** | DataDog APM (optional) | $0-100 |
| **TOTAL** | | **$215-470/month** |

### Scaling (10,000 users)

| Service | Tier | Cost |
|---------|------|------|
| **API Server** | Multiple dynos | $100-200 |
| **Database** | Postgres Premium | $100+ |
| **File Storage** | Cloudflare R2 / AWS S3 | $50-100 |
| **Claude API** | Volume pricing | $200-500 |
| **Other** | Monitoring, backups, CDN | $100-200 |
| **TOTAL** | | **$550-1,100/month** |

### Revenue Model (Future)

```
Free Tier
├─ 2 reports/month
├─ Basic analysis
└─ Doctor discovery

Premium Tier ($9.99/month)
├─ Unlimited reports
├─ Advanced AI analysis
├─ Health timeline
├─ Personalized diet
├─ Doctor booking

Specialist Consultation ($29.99)
├─ 30-min consultation
├─ AI-assisted Q&A
└─ Integration with doctor booking

Corporate/B2B
├─ Enterprise accounts
├─ Bulk user licenses
└─ Custom integrations
```

At 1,000 users with 20% conversion to premium:
- Revenue: ~$2,000/month
- Infra cost: ~$300-400/month
- Gross margin: ~80%

---

## Summary

**RxAnalyze** is designed as a production-ready healthcare platform with:

✅ **Strong Architecture** — Modular monolith, clear concerns, scalable design  
✅ **Security-First** — Encryption at rest/transit, Pundit authorization, audit logs, no PII in logs  
✅ **Medical Safety** — AI safety validator, emergency detection, user disclaimers, knowledge sourced from trusted providers  
✅ **User Privacy** — GDPR-inspired controls, data export/deletion, consent flows  
✅ **Cost-Efficient Beta** — $0 infra + minimal Claude API usage during Phase 1-6  
✅ **Clear Roadmap** — 8 phases over 6 months to production  
✅ **Mobile-First** — React Native + Expo for Android/iOS  
✅ **Localization-Ready** — Architecture supports future Indian language support  

The design separates MVP concerns (auth, upload, analysis, timeline, diet, doctors) into phased milestones, allowing each to be independently tested and validated before moving to the next.

**Ready to implement Phase 1.**
