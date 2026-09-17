# Task 1: Trends Service & API Endpoints

**Context:** You're building the backend for a health timeline feature. This task creates the service layer and API that aggregates lab values across multiple medical reports, enabling frontend charts to show trends over time.

**Location in project:** Backend of RxAnalyze - Rails 8.1 API running on port 3000

---

## What to Build

### Create: `backend/app/services/trends_service.rb`

This service aggregates lab findings across all user reports chronologically.

```ruby
class TrendsService
  def self.get_test_trends(user_id, test_name, start_date = nil, end_date = nil)
    end_date ||= Date.today
    start_date ||= end_date - 1.year

    reports = MedicalReport.where(user_id: user_id)
                            .where('created_at >= ? AND created_at <= ?', start_date.beginning_of_day, end_date.end_of_day)
                            .order(created_at: :asc)

    findings = ReportFinding.where(medical_report_id: reports.pluck(:id))
                            .where(test_name: test_name)
                            .joins(:medical_report)
                            .order('medical_reports.created_at ASC')

    findings.map do |f|
      {
        date: f.medical_report.created_at.to_date.iso8601,
        value: f.test_value&.to_f,
        unit: f.unit,
        reference_min: f.reference_min&.to_f,
        reference_max: f.reference_max&.to_f,
        report_id: f.medical_report_id,
        status: determine_status(f.test_value&.to_f, f.reference_min&.to_f, f.reference_max&.to_f)
      }
    end
  end

  def self.get_available_tests(user_id)
    reports = MedicalReport.where(user_id: user_id)
    
    ReportFinding.where(medical_report_id: reports.pluck(:id))
                 .group(:test_name)
                 .select('test_name, COUNT(*) as count, MAX(medical_reports.created_at) as latest_date')
                 .joins(:medical_report)
                 .map do |f|
                   {
                     test_name: f.test_name,
                     count: f.count,
                     latest_date: f.latest_date.to_date.iso8601
                   }
                 end
                 .sort_by { |t| -t[:count] }
  end

  private

  def self.determine_status(value, min, max)
    return 'normal' if value.nil? || min.nil? || max.nil?
    
    if value < min
      'low'
    elsif value > max
      'high'
    else
      'normal'
    end
  end
end
```

### Create: `backend/app/controllers/api/v1/trends_controller.rb`

Two endpoints: available tests list, and trend data for a specific test.

```ruby
module Api
  module V1
    class TrendsController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/trends/available-tests
      def available_tests
        tests = TrendsService.get_available_tests(current_user.id)
        render json: tests
      end

      # GET /api/v1/trends/:test_name?start_date=2026-01-01&end_date=2026-08-31
      def show
        test_name = params[:test_name]
        start_date = params[:start_date] ? Date.parse(params[:start_date]) : nil
        end_date = params[:end_date] ? Date.parse(params[:end_date]) : nil

        if test_name.blank?
          render json: { error: 'test_name required' }, status: 400
          return
        end

        trends = TrendsService.get_test_trends(current_user.id, test_name, start_date, end_date)
        render json: { test_name: test_name, data: trends }
      end
    end
  end
end
```

### Modify: `backend/config/routes.rb`

Add these routes inside `namespace :api` → `namespace :v1`:

```ruby
get 'trends/available-tests', to: 'trends#available_tests'
get 'trends/:test_name', to: 'trends#show'
```

---

## Testing

After implementing, verify with curl:

```bash
# Get available tests
curl -X GET http://localhost:3000/api/v1/trends/available-tests \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected: 200 OK with JSON array of {test_name, count, latest_date}

# Get trend data for a specific test
curl -X GET "http://localhost:3000/api/v1/trends/Cholesterol?start_date=2026-01-01" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected: 200 OK with JSON {test_name, data: [{date, value, unit, reference_min, reference_max, report_id, status}...]}
```

---

## Requirements (from plan's Global Constraints)

- UTC times, ISO 8601 dates (use `.to_date.iso8601` as shown)
- Only show trends for current_user's reports (authorization via `authenticate_request!`)
- Handle missing/nil values gracefully (already done with `&.to_f`, `||` defaults)

---

## Acceptance Criteria

- ✓ TrendsService created with exact methods & signatures
- ✓ TrendsController created with both endpoints
- ✓ Routes added to config/routes.rb
- ✓ Endpoints return 200 OK with correct JSON structure
- ✓ Dates in ISO8601 format
- ✓ User can only see their own reports' trends
- ✓ Test name filtering works (curl verification above)
