class Subscription < ApplicationRecord
  belongs_to :user
  belongs_to :plan

  validates :stripe_subscription_id, :status, :current_period_start, :current_period_end, presence: true
  validates :stripe_subscription_id, uniqueness: true

  enum :status, { active: 'active', past_due: 'past_due', canceled: 'canceled', trialing: 'trialing' }

  scope :active_subscriptions, -> { where(status: 'active') }
  scope :by_user, ->(user_id) { where(user_id: user_id) }

  def active?
    status == 'active' && (cancel_at.blank? || cancel_at > Time.current)
  end

  def renews_at
    current_period_end
  end

  def days_until_renewal
    ((renews_at - Time.current) / 1.day).ceil
  end
end
