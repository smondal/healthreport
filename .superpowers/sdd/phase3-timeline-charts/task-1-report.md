# Task 1 Report: Trends Service & API Endpoints

**Status:** DONE_WITH_CONCERNS

## What I implemented

1. `backend/app/services/trends_service.rb` — `TrendsService` with `get_test_trends(user_id, test_name, start_date, end_date)` and `get_available_tests(user_id)`, plus private `determine_status`.
2. `backend/app/controllers/api/v1/trends_controller.rb` — `Api::V1::TrendsController` with `available_tests` and `show` actions, `before_action :authenticate_request!`.
3. `backend/config/routes.rb` — added inside `namespace :api / namespace :v1`:
   ```ruby
   get 'trends/available-tests', to: 'trends#available_tests'
   get 'trends/:test_name', to: 'trends#show'
   ```
   (available-tests listed first so it isn't swallowed by the `:test_name` wildcard.)

**One deliberate deviation from the brief's literal code:** the brief's `TrendsService` snippet queries `ReportFinding.where(medical_report_id: ...)` and reads `f.medical_report_id`. The actual schema/model has no `medical_report_id` — `ReportFinding` uses `report_id` as its foreign key (`belongs_to :medical_report, foreign_key: :report_id`; schema column `report_id`), matching the convention already used elsewhere in the codebase (`report.report_findings`, `ReportFinding.create_batch(report.id, ...)`). I changed both occurrences to `report_id` so the queries and the `report_id` JSON field actually work; everything else (method signatures, JSON key names, status logic, `.joins(:medical_report)`, ISO8601 formatting) matches the brief verbatim.

## Test results (curl)

Backend booted against local Postgres with an existing user (JWT generated via `JWT.encode` using the app's `JWT_SECRET_KEY`/dev fallback secret, same mechanism as `ApplicationController#decode_token`). Seeded 3 temporary `ReportFinding` rows ("Cholesterol") on that user's existing reports for realistic output, plus a second temporary user to verify isolation; all seeded data was deleted after testing.

```
=== available-tests (200) ===
[{"test_name":"Cholesterol","count":3,"latest_date":"2026-08-30"}]

=== trends/Cholesterol?start_date=2026-01-01 (200) ===
{"test_name":"Cholesterol","data":[
  {"date":"2026-08-30","value":150.0,"unit":"mg/dL","reference_min":125.0,"reference_max":200.0,"report_id":"b6a2c8c6-...","status":"normal"},
  {"date":"2026-08-30","value":190.0,"unit":"mg/dL","reference_min":125.0,"reference_max":200.0,"report_id":"1d277deb-...","status":"normal"},
  {"date":"2026-08-30","value":230.0,"unit":"mg/dL","reference_min":125.0,"reference_max":200.0,"report_id":"ee488070-...","status":"high"}
]}

=== trends/NoSuchTest (200, empty data — nil handling OK) ===
{"test_name":"NoSuchTest","data":[]}

=== cross-user isolation ===
user1 token -> only sees its own 3 Cholesterol findings (values 150/190/230)
user2 token -> only sees its own 1 Cholesterol finding (value 999), available-tests count=1
(confirms current_user.id scoping works correctly)

=== no-auth request (500, see concern below) ===
GET /api/v1/trends/available-tests with no Authorization header returns HTTP 500
(NoMethodError: undefined method `id' for nil in TrendsController#available_tests)
```

ISO8601 dates confirmed correct (`"2026-08-30"`, `"2026-08-31"`). `status` correctly computed as `normal`/`high` from reference range. `reference_min`/`reference_max`/`value` all floats via `&.to_f`.

## Concerns (why DONE_WITH_CONCERNS)

1. **Pre-existing app-wide auth bug, not introduced by this task:** `ApplicationController#authenticate_request!` does `return if token.nil?` with no rendered response when no/invalid Bearer token is present, so any protected controller (not just this one) 500s instead of returning 401 when called with no `Authorization` header. This is inherited behavior from `ApplicationController`, identical to every other controller in the app — out of scope for this task's brief, but worth flagging since "unauthorized" should really be a 401. I did not fix it since it's shared, unrelated code touched by no part of this brief.
2. **Unrelated environment blocker (fixed only temporarily, not committed):** `backend/Gemfile` on disk (already modified, uncommitted, not part of my task) adds `gem "google-generative-ai", "~> 0.0"` which does not exist on RubyGems, so `bundle install`/`bundle exec` fails outright and the app cannot boot as-is. I temporarily commented that single line out to install/boot/test, then restored the Gemfile to its exact original (uncommitted) content afterward — confirmed via `git diff backend/Gemfile` showing only the pre-existing unrelated addition, nothing from me. I did not commit any Gemfile change. Whoever owns that other in-flight change (translation/AI service work) will need to fix the gem name/version before the app can run again.
3. Brief's literal code (`medical_report_id`) would not have run at all against the real schema — see deviation note above. Flagging in case another task/reviewer expected the literal snippet unmodified.

## Commits created

```
59c2633 feat: add trends API endpoints for health timeline
```
(`git log --oneline 38eb9c2..HEAD`)
