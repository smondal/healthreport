class DietPlanGenerator
  # Generate a personalized diet plan based on user's health metrics
  # @param user [User] User to generate plan for
  # @param health_goal [String] weight_loss, muscle_gain, blood_sugar_control, heart_health
  # @return [Hash] Personalized diet plan
  def self.generate_plan(user, health_goal = 'general_wellness')
    # Get user's latest health metrics
    metrics = get_user_health_metrics(user)

    # Calculate daily calorie target based on goal
    daily_calories = calculate_daily_calories(user, health_goal, metrics)

    # Calculate macro targets
    macros = calculate_macros(health_goal, daily_calories)

    # Identify dietary restrictions
    restrictions = identify_restrictions(metrics)

    {
      user_id: user.id,
      health_goal: health_goal,
      daily_calories: daily_calories,
      protein_target: macros[:protein],
      carb_target: macros[:carbs],
      fat_target: macros[:fat],
      fiber_target: macros[:fiber],
      restrictions: restrictions,
      recommendations: generate_recommendations(metrics, health_goal)
    }
  end

  private

  def self.get_user_health_metrics(user)
    # Get latest health findings for user
    latest_report = user.medical_reports.order(created_at: :desc).first
    return {} unless latest_report

    findings = latest_report.report_findings.index_by(&:test_name)
    {
      glucose: findings['Glucose']&.test_value&.to_f,
      hba1c: findings['HbA1c']&.test_value&.to_f,
      cholesterol: findings['Cholesterol']&.test_value&.to_f,
      blood_pressure: findings['Blood Pressure']&.test_value,
      weight: findings['Weight']&.test_value&.to_f
    }
  end

  def self.calculate_daily_calories(user, goal, metrics)
    # Estimate based on goal
    case goal
    when 'weight_loss'
      1500 # Conservative calorie deficit
    when 'muscle_gain'
      2500 # Surplus for muscle building
    when 'blood_sugar_control'
      2000 # Moderate, focused on carb quality
    when 'heart_health'
      2000 # Standard, low saturated fat
    else
      2000 # General wellness
    end
  end

  def self.calculate_macros(health_goal, daily_calories)
    case health_goal
    when 'weight_loss'
      # Higher protein for satiety
      { protein: (daily_calories * 0.35 / 4).round, carbs: (daily_calories * 0.45 / 4).round, fat: (daily_calories * 0.20 / 9).round, fiber: 35 }
    when 'muscle_gain'
      # Higher protein for muscle building
      { protein: (daily_calories * 0.40 / 4).round, carbs: (daily_calories * 0.45 / 4).round, fat: (daily_calories * 0.15 / 9).round, fiber: 30 }
    when 'blood_sugar_control'
      # Lower carbs, focus on complex
      { protein: (daily_calories * 0.30 / 4).round, carbs: (daily_calories * 0.45 / 4).round, fat: (daily_calories * 0.25 / 9).round, fiber: 40 }
    when 'heart_health'
      # Low saturated fat, high fiber
      { protein: (daily_calories * 0.25 / 4).round, carbs: (daily_calories * 0.55 / 4).round, fat: (daily_calories * 0.20 / 9).round, fiber: 40 }
    else
      # Balanced macros
      { protein: (daily_calories * 0.30 / 4).round, carbs: (daily_calories * 0.50 / 4).round, fat: (daily_calories * 0.20 / 9).round, fiber: 30 }
    end
  end

  def self.identify_restrictions(metrics)
    restrictions = []
    restrictions << 'low-sodium' if metrics[:blood_pressure] && metrics[:blood_pressure].to_i > 130
    restrictions << 'low-sugar' if metrics[:glucose] && metrics[:glucose] > 126
    restrictions << 'low-fat' if metrics[:cholesterol] && metrics[:cholesterol] > 200
    restrictions
  end

  def self.generate_recommendations(metrics, health_goal)
    recommendations = []

    if metrics[:glucose] && metrics[:glucose] > 126
      recommendations << "Choose low glycemic index foods (GI < 55). Focus on whole grains, legumes, and non-starchy vegetables."
    end

    if metrics[:cholesterol] && metrics[:cholesterol] > 200
      recommendations << "Reduce saturated fats. Choose lean proteins, fish, and plant-based options. Include heart-healthy fats like olive oil."
    end

    if metrics[:blood_pressure] && metrics[:blood_pressure].to_s.include?('140') || metrics[:blood_pressure].to_s.include?('90')
      recommendations << "Reduce sodium intake. Aim for less than 2,300 mg/day. Include potassium-rich foods: bananas, spinach, sweet potatoes."
    end

    case health_goal
    when 'weight_loss'
      recommendations << "Include lean proteins (chicken, turkey, fish) to maintain muscle. Fill half your plate with vegetables for volume."
    when 'muscle_gain'
      recommendations << "Prioritize protein intake (25-30g per meal). Include complex carbs post-workout for recovery."
    when 'blood_sugar_control'
      recommendations << "Pair carbs with protein and fat to slow glucose absorption. Include fiber-rich vegetables with every meal."
    end

    recommendations
  end
end
