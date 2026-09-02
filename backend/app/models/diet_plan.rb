class DietPlan < ApplicationRecord
  belongs_to :user
  belongs_to :report, class_name: 'MedicalReport', optional: true
  has_one :family_member, through: :report, source: :family_member

  validates :title, :description, :foods_to_eat, :foods_to_avoid, :daily_calories, :macro_breakdown, presence: true

  enum :diet_type, { balanced: 0, low_sodium: 1, low_sugar: 2, low_cholesterol: 3, high_protein: 4, low_carb: 5, mediterranean: 6, keto: 7 }
  enum :difficulty_level, { beginner: 0, intermediate: 1, advanced: 2 }

  def foods_to_eat_array
    foods_to_eat.is_a?(Array) ? foods_to_eat : JSON.parse(foods_to_eat || '[]')
  end

  def foods_to_avoid_array
    foods_to_avoid.is_a?(Array) ? foods_to_avoid : JSON.parse(foods_to_avoid || '[]')
  end

  def macro_breakdown_hash
    macro_breakdown.is_a?(Hash) ? macro_breakdown : JSON.parse(macro_breakdown || '{}')
  end

  def sample_meals_array
    sample_meals.is_a?(Array) ? sample_meals : JSON.parse(sample_meals || '[]')
  end
end
