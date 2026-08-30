class HealthRecommendation < ApplicationRecord
  belongs_to :user

  validates :text, :category, :urgency, presence: true
  validates :category, inclusion: { in: %w(diet exercise lifestyle medical monitoring) }

  enum :urgency, { low: 0, medium: 1, high: 2, critical: 3 }
  enum :recommendation_type, { general: 0, lifestyle: 1, dietary: 2, medical_followup: 3 }
end
