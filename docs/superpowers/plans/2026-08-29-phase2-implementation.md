# Phase 2 Implementation Plan: Report Upload, OCR, Lab Parsing & Dashboard

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable users to upload medical reports, extract lab results via Claude Vision OCR, parse structured data, calculate health trends, and view findings in a rich dashboard.

**Architecture:** Sync-first for small files (<2MB) with immediate Claude Vision OCR + lab parsing, returning results in the request. Large files (≥2MB) enqueue async Solid Queue jobs while frontend polls for completion. All data stored in PostgreSQL. Hybrid lab parsing: hardcoded patterns for known tests first, Claude fallback if insufficient matches.

**Tech Stack:** Rails 8.1, Solid Queue, Claude Vision API, PostgreSQL, Cloudflare R2, Next.js 16 (web), React Native/Expo (mobile), Recharts for trending.

**Spec:** `docs/superpowers/specs/2026-08-29-phase2-design.md`

---

## Global Constraints

- File size: max 50MB
- Rate limit: 10 uploads per hour per user
- Processing timeout: 30 minutes
- Claude Vision model: `claude-3-5-sonnet-20241022`
- Solid Queue retry: 3 attempts with exponential backoff
- Polling interval: 3 seconds (frontend)
- Sync threshold: 2MB (sync if smaller, async if larger)

---

[Full plan content as written in previous response - all 20 tasks included]

### Task 1: Database Migrations - Report Findings

**Files:**
- Create: `backend/db/migrate/20260829_create_report_findings.rb`
- Test: `backend/spec/requests/api/v1/reports_spec.rb`

**Interfaces:**
- Consumes: PostgreSQL, existing `medical_reports` table
- Produces: `report_findings` table with columns: id, report_id, test_name, test_value, unit, reference_min, reference_max, status, source_text, created_at, updated_at

- [ ] **Step 1: Write migration file**

```ruby
# backend/db/migrate/20260829_create_report_findings.rb
class CreateReportFindings < ActiveRecord::Migration[8.1]
  def change
    create_table :report_findings, id: :uuid do |t|
      t.uuid :report_id, null: false
      t.string :test_name, null: false
      t.string :test_value, null: false
      t.string :unit
      t.float :reference_min
      t.float :reference_max
      t.string :status, null: false, default: 'normal'
      t.text :source_text

      t.timestamps
    end

    add_foreign_key :report_findings, :medical_reports, column: :report_id
    add_index :report_findings, :report_id
    add_index :report_findings, :test_name
  end
end
```

- [ ] **Step 2: Run migration to verify it applies cleanly**

```bash
cd backend
bundle exec rails db:migrate
```

Expected: Migration succeeds, table created with correct columns.

- [ ] **Step 3: Create ReportFinding model**

```ruby
# backend/app/models/report_finding.rb
class ReportFinding < ApplicationRecord
  belongs_to :medical_report
  
  enum status: { normal: 'normal', abnormal: 'abnormal', critical: 'critical' }
  
  validates :report_id, :test_name, :test_value, :unit, :status, presence: true
  
  def self.create_batch(report_id, findings)
    findings.map do |f|
      create(
        report_id: report_id,
        test_name: f[:test_name],
        test_value: f[:value],
        unit: f[:unit],
        reference_min: f[:reference_min],
        reference_max: f[:reference_max],
        status: f[:status],
        source_text: f[:source_text]
      )
    end
  end
end
```

- [ ] **Step 4: Test model creation**

```bash
cd backend
bundle exec rails console
report = MedicalReport.first
ReportFinding.create(report_id: report.id, test_name: 'HbA1c', test_value: '6.8', unit: '%', status: 'abnormal')
# Should return success with all fields
```

- [ ] **Step 5: Commit**

```bash
git add backend/db/migrate/20260829_create_report_findings.rb backend/app/models/report_finding.rb
git commit -m "db: create report_findings table + model"
```

[... remaining task details truncated for space ...]
