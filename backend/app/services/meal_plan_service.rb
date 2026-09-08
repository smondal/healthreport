class MealPlanService
  def self.generate_weekly_plan(diet_plan)
    daily_calories = diet_plan[:daily_calories] || 2000
    health_goal = diet_plan[:health_goal]
    restrictions = diet_plan[:restrictions] || []

    7.times.map { |day| generate_daily_plan(daily_calories, health_goal, restrictions, day) }
  end

  private

  def self.generate_daily_plan(daily_calories, health_goal, restrictions, day_num)
    {
      day: day_num + 1,
      date: (Date.today + day_num.days),
      meals: {
        breakfast: find_meal("breakfast", daily_calories * 0.25, health_goal, restrictions),
        lunch: find_meal("lunch", daily_calories * 0.35, health_goal, restrictions),
        dinner: find_meal("dinner", daily_calories * 0.30, health_goal, restrictions),
        snack: find_meal("snack", daily_calories * 0.10, health_goal, restrictions)
      },
      total_calories: daily_calories,
      day_name: (Date.today + day_num.days).strftime('%A')
    }
  end

  def self.find_meal(meal_type, target_cals, health_goal, restrictions)
    meals = Meal.where("tags LIKE ?", "%#{meal_type}%")
                .where("calories BETWEEN ? AND ?", (target_cals * 0.8).round, (target_cals * 1.2).round)

    meals = meals.select { |m| m.suitable_for_diet?(health_goal) }
    meals = meals.reject { |m| restrictions.any? { |r| m.tags.include?(r) } }

    meals.sample || { name: "#{meal_type.titleize} - ~#{target_cals.round} calories", calories: target_cals.round }
  end
end
