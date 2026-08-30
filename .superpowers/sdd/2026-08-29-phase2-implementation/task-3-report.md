# Task 3 Report: ReportAnalysis & ReportProcessingJob Migrations

**Status:** DONE

## Commits

- `ffbb71e` Align ReportAnalysis and ReportProcessingJob with Phase 2 Task 3 spec

(Repo history starts from `a3cb3d4 Initial commit: Phase 1 complete`, which is the
only prior commit — no other Task 3 commits exist yet.)

## What was found / done

The migration and model files for `ReportAnalysis` and `ReportProcessingJob`
already existed on disk and were already migrated (schema version
`20260830000004`), but they used a different field layout than the Task 3 spec
(e.g. `claude_response`/`summary`/`urgency`/`education_points` instead of
`analysis_text`/`risk_level`/`urgency_recommendation`, and `job_id`/
`progress_percent` instead of `retry_count`/`last_error_at`). Grepped the rest
of the backend (controllers, jobs, services, specs) and found nothing else
referenced those old field names, so it was safe to realign.

Steps taken:
1. `bundle exec rails db:rollback STEP=2` to revert the two existing migrations.
2. Rewrote `backend/db/migrate/20260830000003_create_report_analysis.rb` to
   create `report_analyses` with: `report_id` (UUID FK to `medical_reports`,
   unique index for the 1:1 relationship), `analysis_text` (text, `null: false`),
   `possible_conditions` (text), `risk_level` (string, default `'low'`, indexed),
   `urgency_recommendation` (text), timestamps.
3. Rewrote `backend/db/migrate/20260830000004_create_report_processing_jobs.rb`
   to create `report_processing_jobs` with: `report_id` (UUID FK, non-unique
   index), `status` (string, default `'pending'`, `null: false`, indexed),
   `error_message` (text), `retry_count` (integer, default 0, `null: false`),
   `last_error_at` (datetime), `started_at` (datetime), `completed_at`
   (datetime), timestamps.
4. Ran `bundle exec rails db:migrate` — both migrations applied cleanly,
   `db/schema.rb` regenerated to version `20260830000004`.
5. Rewrote `backend/app/models/report_analysis.rb`:
   - `belongs_to :medical_report, foreign_key: :report_id`
   - `enum :risk_level, { low: 'low', moderate: 'moderate', high: 'high', critical: 'critical' }`
   - `validates :report_id, presence: true`
   - `validates :analysis_text, presence: true`
6. Rewrote `backend/app/models/report_processing_job.rb`:
   - `belongs_to :medical_report, foreign_key: :report_id`
   - `enum :status, { pending: 'pending', processing: 'processing', completed: 'completed', failed: 'failed' }`
   - `MAX_RETRIES = 3` and `PROCESSING_TIMEOUT = 30.minutes` constants
     reflecting the Phase 2 global constraints (Solid Queue 3-attempt retry,
     30-minute processing timeout).
   - Status-tracking methods: `mark_processing!`, `mark_completed!`,
     `mark_failed!(message)` (bumps `retry_count`, stamps `last_error_at`),
     `retryable?`.
   - Scopes: `stale` (processing jobs past the timeout), `exhausted` (failed
     jobs that have used up all retries).
7. Checked `backend/app/models/medical_report.rb` — it already had
   `has_one :report_analysis, dependent: :destroy, foreign_key: :report_id`
   and `has_many :report_processing_jobs, dependent: :destroy, foreign_key: :report_id`
   from prior scaffolding, so no change was needed there.
8. Verified everything in `rails runner` (see Test Summary), then committed.

## Test Summary

Ran ad hoc `rails runner` scripts inside a transaction (rolled back, no data
persisted): created a `User`/`MedicalReport`, then a `ReportAnalysis` with all
fields (risk_level enum predicate `high?` returned true), confirmed
`MedicalReport#report_analysis` resolves the created record, confirmed
`analysis_text` presence validation rejects a blank one, confirmed the DB
unique index on `report_analyses.report_id` raises `ActiveRecord::RecordNotUnique`
on a second insert for the same report. For `ReportProcessingJob`: verified
default status is `pending`, `mark_processing!` sets `status=processing` and
`started_at`, `mark_failed!` sets `status=failed`, increments `retry_count`,
sets `error_message`/`last_error_at`, and `retryable?` correctly flips to
`false` once `retry_count` reaches `MAX_RETRIES` (3); `mark_completed!` sets
`status=completed` and `completed_at`; confirmed
`MedicalReport#report_processing_jobs` returns the created job. No existing
spec/test files cover these models (none found under `spec/` or `test/`), so
no automated test suite was run — all verification was manual via
`rails runner`.

## Concerns

- No RSpec/Minitest model specs exist yet for `ReportFinding`, `ReportTrend`,
  `ReportAnalysis`, or `ReportProcessingJob` — worth flagging for a follow-up
  testing task if Phase 2 expects automated coverage.
- The pre-existing (now replaced) migrations had already been run and
  committed as part of the "Phase 1 complete" initial commit, which was
  unexpected given the task briefing said Task 3 hadn't started. I rolled
  back and rewrote in place rather than layering a new migration on top,
  since nothing else in the codebase depended on the old column names — flag
  if a different resolution (e.g. additive migration preserving old columns)
  was expected.
- Per spec, `status` and `risk_level` are stored as native Postgres `string`
  columns with Rails string-backed enums (matching the `ReportTrend` model's
  existing convention), rather than the integer-backed enum convention used
  by `ReportFinding`/`MedicalReport`. This matches the literal task spec
  ("string, enum: ...") but means the two enum conventions now coexist in the
  codebase — worth a style decision later.
