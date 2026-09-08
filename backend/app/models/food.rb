class Food < ApplicationRecord
  validates :name, :food_group, :category, :calories_per_100g, presence: true

  enum :food_group, { vegetable: 0, fruit: 1, protein: 2, grain: 3, dairy: 4, oil: 5, spice: 6 }

  scope :low_glycemic, -> { where("glycemic_index <= 55") }
  scope :high_protein, -> { where("protein_g >= 10") }
  scope :low_sodium, -> { where("suitable_for LIKE ?", "%low-sodium%") }
  scope :vegetarian, -> { where("tags LIKE ?", "%vegetarian%") }

  def self.search_by_tags(tag)
    where("tags LIKE ?", "%#{tag}%")
  end

  def suitable_for_list
    suitable_for&.split(",")&.map(&:strip) || []
  end

  def macros
    { protein: protein_g, carbs: carbs_g, fat: fat_g, fiber: fiber_g }
  end
end
