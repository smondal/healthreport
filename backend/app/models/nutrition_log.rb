class NutritionLog < ApplicationRecord
  belongs_to :user
  belongs_to :meal

  validates :user_id, :meal_id, :date, presence: true

  scope :today, -> { where(date: Date.today) }
  scope :this_week, -> { where("date >= ? AND date <= ?", Date.today.beginning_of_week, Date.today.end_of_week) }
  scope :this_month, -> { where("date >= ? AND date <= ?", Date.today.beginning_of_month, Date.today.end_of_month) }

  def self.daily_summary(user_id, date = Date.today)
    logs = where(user_id: user_id, date: date)
    {
      total_calories: logs.sum(&:calories_consumed),
      total_protein: logs.sum(&:protein_consumed),
      total_carbs: logs.sum(&:carbs_consumed),
      total_fat: logs.sum(&:fat_consumed),
      meal_count: logs.count
    }
  end

  def self.weekly_summary(user_id)
    logs = where(user_id: user_id).this_week
    days = (Date.today.beginning_of_week..Date.today.end_of_week).map { |date|
      daily_summary(user_id, date)
    }
    {
      days: days,
      avg_daily_calories: (days.map { |d| d[:total_calories] }.sum / 7.0).round(0),
      total_meals: logs.count
    }
  end
end
