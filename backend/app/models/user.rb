class User < ApplicationRecord
  has_secure_password
  has_one :health_profile, dependent: :destroy
  has_many :family_members, dependent: :destroy
  has_many :medical_reports, dependent: :destroy
  has_many :report_trends, dependent: :destroy
  has_many :health_recommendations, dependent: :destroy
  has_many :diet_plans, dependent: :destroy
  has_many :family_sharings_shared_by, class_name: 'FamilySharing', foreign_key: 'shared_by_user_id', dependent: :destroy
  has_many :family_sharings_shared_with, class_name: 'FamilySharing', foreign_key: 'shared_with_user_id', dependent: :destroy
  has_many :shared_family_members, through: :family_sharings_shared_with, source: :family_member

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, presence: true
  validates :password, presence: true, length: { minimum: 8 }, if: -> { new_record? || !password.nil? }
  validates :language_preference, inclusion: { in: %w(english hindi bengali) }

  enum :role, { user: 0, admin: 1, support: 2 }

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

  private

  def create_default_health_profile
    build_health_profile(user_id: id)
  end

  def create_default_family_member
    # Create a "self" family member for the user
    family_members.build(name: name, relationship: :self, is_primary: true)
  end
end
