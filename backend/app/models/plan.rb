class Plan < ApplicationRecord
  has_many :subscriptions, dependent: :destroy

  validates :name, :price, :monthly_analyses, :stripe_price_id, presence: true
  validates :stripe_price_id, uniqueness: true
  validates :price, numericality: { greater_than_or_equal_to: 0 }
  validates :monthly_analyses, numericality: { greater_than: 0 }

  enum :tier, { free: 0, starter: 1, pro: 2 }

  scope :active, -> { where(active: true) }
  scope :by_tier, ->(tier) { where(tier: tier) }

  def display_name
    "#{name} - #{monthly_analyses} analyses/month"
  end

  def cost_per_analysis
    if monthly_analyses == 999
      0  # Unlimited (Pro)
    else
      (price / monthly_analyses).round(2)
    end
  end
end
