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

ActiveRecord::Schema[8.1].define(version: 2026_09_09_060901) do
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

  create_table "diet_plans", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "daily_calories"
    t.text "description"
    t.integer "diet_type"
    t.integer "difficulty_level"
    t.jsonb "foods_to_avoid"
    t.jsonb "foods_to_eat"
    t.text "health_tips"
    t.jsonb "macro_breakdown"
    t.uuid "report_id"
    t.jsonb "sample_meals"
    t.string "title"
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
  end

  create_table "doctors", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "address"
    t.string "availability_status", default: "available"
    t.time "available_from"
    t.time "available_to"
    t.string "booking_platform_url"
    t.string "city", null: false
    t.string "clinic_name"
    t.datetime "created_at", null: false
    t.string "email"
    t.string "encrypted_phone"
    t.decimal "latitude", precision: 10, scale: 8
    t.decimal "longitude", precision: 11, scale: 8
    t.string "name", null: false
    t.string "pin_code"
    t.decimal "rating", precision: 3, scale: 1, default: "0.0"
    t.uuid "specialty_id", null: false
    t.string "state", null: false
    t.datetime "updated_at", null: false
    t.boolean "verified", default: false
    t.string "whatsapp"
    t.integer "years_of_experience", default: 0
    t.index ["city", "specialty_id"], name: "index_doctors_on_city_and_specialty_id"
    t.index ["city"], name: "index_doctors_on_city"
    t.index ["email"], name: "index_doctors_on_email"
    t.index ["latitude", "longitude"], name: "index_doctors_on_latitude_and_longitude"
    t.index ["specialty_id"], name: "index_doctors_on_specialty_id"
    t.index ["whatsapp"], name: "index_doctors_on_whatsapp"
  end

  create_table "family_members", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "blood_type"
    t.datetime "created_at", null: false
    t.date "date_of_birth"
    t.string "gender"
    t.boolean "is_primary", default: false
    t.text "medical_conditions"
    t.text "medications"
    t.string "name", null: false
    t.integer "relationship", default: 0
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["user_id", "name"], name: "index_family_members_on_user_id_and_name", unique: true
    t.index ["user_id"], name: "index_family_members_on_user_id"
  end

  create_table "family_sharings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.date "accepted_at"
    t.integer "access_level", default: 0
    t.datetime "created_at", null: false
    t.uuid "family_member_id", null: false
    t.text "message"
    t.uuid "shared_by_user_id", null: false
    t.uuid "shared_with_user_id", null: false
    t.integer "status", default: 0
    t.datetime "updated_at", null: false
    t.index ["family_member_id"], name: "index_family_sharings_on_family_member_id"
    t.index ["shared_by_user_id", "shared_with_user_id", "family_member_id"], name: "idx_family_sharing_unique", unique: true
    t.index ["shared_by_user_id"], name: "index_family_sharings_on_shared_by_user_id"
    t.index ["shared_with_user_id"], name: "index_family_sharings_on_shared_with_user_id"
  end

  create_table "foods", force: :cascade do |t|
    t.decimal "calories_per_100g"
    t.decimal "carbs_g"
    t.string "category"
    t.datetime "created_at", null: false
    t.decimal "fat_g"
    t.decimal "fiber_g"
    t.string "food_group"
    t.integer "glycemic_index"
    t.string "name"
    t.decimal "protein_g"
    t.text "suitable_for"
    t.text "tags"
    t.datetime "updated_at", null: false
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

  create_table "health_recommendations", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "category"
    t.datetime "created_at", null: false
    t.string "recommendation_type"
    t.text "text"
    t.datetime "updated_at", null: false
    t.integer "urgency"
    t.uuid "user_id", null: false
  end

  create_table "meals", force: :cascade do |t|
    t.decimal "calories"
    t.decimal "carbs_g"
    t.datetime "created_at", null: false
    t.string "cuisine"
    t.text "description"
    t.string "difficulty_level"
    t.decimal "fat_g"
    t.decimal "fiber_g"
    t.text "ingredients"
    t.string "name"
    t.integer "preparation_time_minutes"
    t.decimal "protein_g"
    t.text "tags"
    t.datetime "updated_at", null: false
  end

  create_table "medical_knowledge", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "category", null: false
    t.text "content", null: false
    t.datetime "created_at", null: false
    t.text "embeddings"
    t.string "source", null: false
    t.string "tags", default: [], array: true
    t.string "title", null: false
    t.datetime "updated_at", null: false
    t.string "verified_by"
    t.integer "version", default: 1
  end

  create_table "medical_reports", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "doctor_clinic"
    t.bigint "doctor_id"
    t.string "doctor_name"
    t.string "doctor_phone"
    t.datetime "extracted_at"
    t.uuid "family_member_id"
    t.string "file_key"
    t.integer "file_size"
    t.string "filename"
    t.string "mime_type"
    t.datetime "processed_at"
    t.text "processing_error"
    t.integer "processing_status", default: 0
    t.integer "report_type", default: 0
    t.boolean "skip_ai_analysis", default: false
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["created_at"], name: "index_medical_reports_on_created_at"
    t.index ["doctor_id"], name: "index_medical_reports_on_doctor_id"
    t.index ["family_member_id"], name: "index_medical_reports_on_family_member_id"
    t.index ["processing_status"], name: "index_medical_reports_on_processing_status"
    t.index ["skip_ai_analysis"], name: "index_medical_reports_on_skip_ai_analysis"
    t.index ["user_id"], name: "index_medical_reports_on_user_id"
  end

  create_table "medical_sources", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "description"
    t.string "name", null: false
    t.boolean "trustworthy", default: false
    t.datetime "updated_at", null: false
    t.string "url"
    t.index ["name"], name: "index_medical_sources_on_name", unique: true
  end

  create_table "nutrition_logs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.decimal "calories_consumed"
    t.decimal "carbs_consumed"
    t.datetime "created_at", null: false
    t.date "date"
    t.decimal "fat_consumed"
    t.bigint "meal_id", null: false
    t.decimal "protein_consumed"
    t.time "time"
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
  end

  create_table "plans", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.boolean "active", default: true
    t.datetime "created_at", null: false
    t.text "description"
    t.integer "monthly_analyses", null: false
    t.string "name", null: false
    t.decimal "price", precision: 10, scale: 2, null: false
    t.string "stripe_price_id", null: false
    t.integer "tier", default: 0
    t.datetime "updated_at", null: false
    t.index ["stripe_price_id"], name: "index_plans_on_stripe_price_id", unique: true
  end

  create_table "report_analyses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "analysis_text", null: false
    t.datetime "created_at", null: false
    t.text "possible_conditions"
    t.uuid "report_id", null: false
    t.string "risk_level", default: "low"
    t.datetime "updated_at", null: false
    t.text "urgency_recommendation"
    t.index ["report_id"], name: "index_report_analyses_on_report_id", unique: true
    t.index ["risk_level"], name: "index_report_analyses_on_risk_level"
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
    t.datetime "last_error_at"
    t.uuid "report_id", null: false
    t.integer "retry_count", default: 0, null: false
    t.datetime "started_at"
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.index ["report_id"], name: "index_report_processing_jobs_on_report_id"
    t.index ["status"], name: "index_report_processing_jobs_on_status"
  end

  create_table "report_sharings", force: :cascade do |t|
    t.boolean "access_granted", default: true
    t.datetime "created_at", null: false
    t.string "doctor_email"
    t.bigint "doctor_id"
    t.datetime "last_viewed_at"
    t.uuid "medical_report_id", null: false
    t.text "message"
    t.string "share_token", null: false
    t.string "share_type", null: false
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.integer "view_count", default: 0
    t.index ["medical_report_id", "doctor_id"], name: "index_report_sharings_on_medical_report_id_and_doctor_id"
    t.index ["share_token"], name: "index_report_sharings_on_share_token", unique: true
    t.index ["user_id", "doctor_id"], name: "index_report_sharings_on_user_id_and_doctor_id"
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

  create_table "specialties", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "description"
    t.string "icon", default: "👨‍⚕️"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_specialties_on_name", unique: true
  end

  create_table "subscriptions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "cancel_at"
    t.datetime "canceled_at"
    t.datetime "created_at", null: false
    t.datetime "current_period_end", null: false
    t.datetime "current_period_start", null: false
    t.uuid "plan_id", null: false
    t.string "status", default: "active"
    t.string "stripe_subscription_id", null: false
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["status"], name: "index_subscriptions_on_status"
    t.index ["stripe_subscription_id"], name: "index_subscriptions_on_stripe_subscription_id", unique: true
    t.index ["user_id"], name: "index_subscriptions_on_user_id"
  end

  create_table "users", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.integer "analyses_used_this_month", default: 0
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.string "email", null: false
    t.string "language_preference", default: "english"
    t.datetime "last_quota_reset", default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "last_sign_in_at"
    t.decimal "monthly_api_cost", precision: 10, scale: 2, default: "0.0"
    t.string "name", null: false
    t.boolean "notification_emails_enabled", default: true
    t.jsonb "oauth_providers", default: {}
    t.string "password_digest", null: false
    t.datetime "quota_exceeded_at"
    t.integer "role", default: 0, null: false
    t.string "stripe_customer_id"
    t.integer "subscription_tier", default: 0
    t.decimal "total_api_cost", precision: 10, scale: 2, default: "0.0"
    t.datetime "updated_at", null: false
    t.index ["deleted_at"], name: "index_users_on_deleted_at"
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "audit_logs", "users"
  add_foreign_key "diet_plans", "medical_reports", column: "report_id"
  add_foreign_key "diet_plans", "users"
  add_foreign_key "doctors", "specialties"
  add_foreign_key "family_members", "users"
  add_foreign_key "family_sharings", "family_members"
  add_foreign_key "family_sharings", "users", column: "shared_by_user_id"
  add_foreign_key "family_sharings", "users", column: "shared_with_user_id"
  add_foreign_key "health_profiles", "users"
  add_foreign_key "health_recommendations", "users"
  add_foreign_key "medical_reports", "family_members"
  add_foreign_key "medical_reports", "users"
  add_foreign_key "nutrition_logs", "meals"
  add_foreign_key "nutrition_logs", "users"
  add_foreign_key "report_analyses", "medical_reports", column: "report_id"
  add_foreign_key "report_findings", "medical_reports", column: "report_id"
  add_foreign_key "report_processing_jobs", "medical_reports", column: "report_id"
  add_foreign_key "report_sharings", "medical_reports"
  add_foreign_key "report_sharings", "users"
  add_foreign_key "report_trends", "users"
  add_foreign_key "subscriptions", "plans"
  add_foreign_key "subscriptions", "users"
end
