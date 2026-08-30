# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_08_30_000004) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "audit_logs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.integer "action", null: false
    t.datetime "created_at", null: false
    t.string "ip_address"
    t.jsonb "metadata", default: {}
    t.datetime "updated_at", null: false
    t.uuid "user_id"
    t.index ["action"], name: "index_audit_logs_on_action"
    t.index ["created_at"], name: "index_audit_logs_on_created_at"
    t.index ["user_id"], name: "index_audit_logs_on_user_id"
  end

  create_table "health_profiles", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.date "date_of_birth"
    t.datetime "deleted_at"
    t.integer "dietary_preference", default: 0
    t.text "encrypted_allergies"
    t.text "encrypted_existing_conditions"
    t.text "encrypted_medications"
    t.integer "gender", default: 0
    t.decimal "height_cm", precision: 5, scale: 2
    t.string "preferred_language", default: "en"
    t.jsonb "preferred_location", default: {}
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.decimal "weight_kg", precision: 5, scale: 2
    t.index ["deleted_at"], name: "index_health_profiles_on_deleted_at"
    t.index ["user_id"], name: "index_health_profiles_on_user_id", unique: true
  end

  create_table "medical_reports", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "file_key"
    t.integer "file_size"
    t.string "filename"
    t.string "mime_type"
    t.datetime "processed_at"
    t.text "processing_error"
    t.integer "processing_status", default: 0
    t.string "report_type", default: "general"
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["created_at"], name: "index_medical_reports_on_created_at"
    t.index ["processing_status"], name: "index_medical_reports_on_processing_status"
    t.index ["user_id"], name: "index_medical_reports_on_user_id"
  end

  create_table "report_analyses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.jsonb "claude_response"
    t.datetime "created_at", null: false
    t.jsonb "education_points"
    t.text "lifestyle_recommendations"
    t.jsonb "possible_conditions"
    t.uuid "report_id", null: false
    t.text "summary"
    t.datetime "updated_at", null: false
    t.string "urgency", default: "low"
    t.index ["report_id"], name: "idx_report_analyses_unique_report_id", unique: true
    t.index ["report_id"], name: "index_report_analyses_on_report_id"
    t.index ["urgency"], name: "index_report_analyses_on_urgency"
  end

  create_table "report_findings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.float "reference_max"
    t.float "reference_min"
    t.uuid "report_id", null: false
    t.text "source_text"
    t.integer "status", default: 0
    t.string "test_name"
    t.string "test_value"
    t.string "unit"
    t.datetime "updated_at", null: false
    t.index ["report_id"], name: "index_report_findings_on_report_id"
    t.index ["test_name"], name: "index_report_findings_on_test_name"
  end

  create_table "report_processing_jobs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.text "error_message"
    t.string "job_id"
    t.integer "progress_percent", default: 0
    t.uuid "report_id", null: false
    t.datetime "started_at"
    t.integer "status", default: 0
    t.datetime "updated_at", null: false
    t.index ["job_id"], name: "index_report_processing_jobs_on_job_id", unique: true
    t.index ["report_id"], name: "index_report_processing_jobs_on_report_id"
    t.index ["status"], name: "index_report_processing_jobs_on_status"
  end

  create_table "report_trends", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.date "dates", default: [], array: true
    t.datetime "last_updated_at"
    t.string "test_name", null: false
    t.string "trend_direction", default: "stable"
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.float "values", default: [], array: true
    t.index ["test_name"], name: "index_report_trends_on_test_name"
    t.index ["user_id", "test_name"], name: "index_report_trends_on_user_id_and_test_name", unique: true
    t.index ["user_id"], name: "index_report_trends_on_user_id"
  end

  create_table "users", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.string "email", null: false
    t.datetime "last_sign_in_at"
    t.string "name", null: false
    t.jsonb "oauth_providers", default: {}
    t.string "password_digest", null: false
    t.integer "role", default: 0, null: false
    t.datetime "updated_at", null: false
    t.index ["deleted_at"], name: "index_users_on_deleted_at"
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "audit_logs", "users"
  add_foreign_key "health_profiles", "users"
  add_foreign_key "medical_reports", "users"
  add_foreign_key "report_analyses", "medical_reports", column: "report_id"
  add_foreign_key "report_findings", "medical_reports", column: "report_id"
  add_foreign_key "report_processing_jobs", "medical_reports", column: "report_id"
  add_foreign_key "report_trends", "users"
end
