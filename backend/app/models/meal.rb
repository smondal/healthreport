class Meal < ApplicationRecord
  has_many :nutrition_logs, dependent: :destroy

  validates :name, :cuisine, :calories, presence: true

  scope :breakfast, -> { where("tags LIKE ?", "%breakfast%") }
  scope :lunch, -> { where("tags LIKE ?", "%lunch%") }
  scope :dinner, -> { where("tags LIKE ?", "%dinner%") }
  scope :vegetarian, -> { where("tags LIKE ?", "%vegetarian%") }
  scope :low_calorie, -> { where("calories <= 400") }
  scope :high_protein, -> { where("protein_g >= 20") }

  def tags_array
    tags&.split(",")&.map(&:strip) || []
  end

  def macros
    { protein: protein_g, carbs: carbs_g, fat: fat_g, fiber: fiber_g }
  end

  def suitable_for_diet?(diet_goal)
    case diet_goal
    when 'weight_loss'
      calories <= 500 && protein_g >= 20
    when 'muscle_gain'
      protein_g >= 25 && calories >= 400
    when 'blood_sugar_control'
      !tags.include?('high-glycemic') && carbs_g <= 50
    when 'heart_health'
      fat_g <= 10 && fiber_g >= 5
    else
      true
    end
  end
end
