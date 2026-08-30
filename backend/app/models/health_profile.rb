class HealthProfile < ApplicationRecord
  belongs_to :user
  attr_encrypted :allergies
  attr_encrypted :medications
  attr_encrypted :existing_conditions

  validates :user_id, presence: true, uniqueness: true

  enum :gender, { not_specified: 0, male: 1, female: 2, other: 3 }, prefix: true
  enum :dietary_preference, { not_specified: 0, vegetarian: 1, non_vegetarian: 2, vegan: 3, jain: 4 }, prefix: true

  def age
    return nil unless date_of_birth.present?
    ((Time.zone.now - date_of_birth.to_time) / 1.year.seconds).floor
  end

  def bmi
    return nil unless height_cm.present? && weight_kg.present?
    return nil if height_cm.zero?
    (weight_kg / ((height_cm / 100) ** 2)).round(2)
  end
end
