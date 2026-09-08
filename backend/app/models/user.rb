class User < ApplicationRecord
  has_secure_password
  has_one :health_profile, dependent: :destroy
  has_many :family_members, dependent: :destroy
  has_many :medical_reports, dependent: :destroy
  has_many :report_trends, dependent: :destroy
  has_many :health_recommendations, dependent: :destroy
  has_many :diet_plans, dependent: :destroy
  has_many :nutrition_logs, dependent: :destroy
  has_many :family_sharings_shared_by, class_name: 'FamilySharing', foreign_key: 'shared_by_user_id', dependent: :destroy
  has_many :family_sharings_shared_with, class_name: 'FamilySharing', foreign_key: 'shared_with_user_id', dependent: :destroy
  has_many :shared_family_members, through: :family_sharings_shared_with, source: :family_member
  has_many :subscriptions, dependent: :destroy
  has_one :active_subscription, -> { where(status: 'active').order(created_at: :desc) }, class_name: 'Subscription'
  has_many :report_sharings, dependent: :destroy

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, presence: true
  validates :password, presence: true, length: { minimum: 8 }, if: -> { new_record? || !password.nil? }
  validates :language_preference, inclusion: { in: %w(english hindi bengali) }

  enum :role, { user: 0, admin: 1, support: 2 }
  enum :subscription_tier, { free: 0, starter: 1, pro: 2 }

  before_create :create_default_health_profile, :create_default_family_member

  def generate_jwt_token
    payload = {
      user_id: id,
      email: email,
      role: role,
      iat: Time.current.to_i,
      exp: (Time.current + 15.minutes).to_i
    }
    secret = ENV['JWT_SECRET_KEY'] || 'development-secret-key-change-in-production'
    JWT.encode(payload, secret, 'HS256')
  end

  def generate_refresh_token
    payload = {
      user_id: id,
      type: 'refresh',
      iat: Time.current.to_i,
      exp: (Time.current + 7.days).to_i
    }
    secret = ENV['JWT_SECRET_KEY'] || 'development-secret-key-change-in-production'
    JWT.encode(payload, secret, 'HS256')
  end

  def get_monthly_quota_limit
    # Get quota from active subscription plan, or default to free tier
    if active_subscription&.plan
      active_subscription.plan.monthly_analyses
    else
      5  # Default free tier
    end
  end

  def current_plan
    active_subscription&.plan
  end

  def subscription_tier_name
    current_plan&.tier || 'free'
  end

  def can_analyze_report?
    reset_quota_if_needed
    analyses_used_this_month < get_monthly_quota_limit
  end

  def increment_analysis_count
    reset_quota_if_needed
    increment!(:analyses_used_this_month)
  end

  def add_api_cost(cost_amount)
    increment!(:total_api_cost, cost_amount)
    increment!(:monthly_api_cost, cost_amount)

    if monthly_api_cost > 50.0
      update(quota_exceeded_at: Time.current)
      Rails.logger.warn("⚠️ User #{email} exceeded $50 monthly API cost threshold!")
    end
  end

  def reset_quota_if_needed
    return if last_quota_reset.blank? || last_quota_reset > 1.month.ago

    update(
      analyses_used_this_month: 0,
      monthly_api_cost: 0.0,
      last_quota_reset: Time.current
    )
  end

  def quota_usage_percent
    limit = get_monthly_quota_limit
    ((analyses_used_this_month.to_f / limit) * 100).round(1)
  end

  private

  def create_default_health_profile
    build_health_profile(user_id: id)
  end

  def create_default_family_member
    # Create a "self" family member for the user
    family_members.build(name: name, relationship: :self, is_primary: true)
  end
end
