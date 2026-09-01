class DietPlanGenerator
  def self.generate(report_id)
    report = MedicalReport.find(report_id)
    findings = report.report_findings
    analysis = report.report_analysis
    user = report.user

    Rails.logger.info("DietPlanGenerator: Starting for report #{report_id}")
    Rails.logger.info("DietPlanGenerator: Analysis present: #{analysis.present?}, Findings count: #{findings.count}")

    if analysis.blank?
      Rails.logger.warn("DietPlanGenerator: Skipping - no analysis")
      return nil
    end

    # Use configured AI provider (Claude or Gemini)
    Rails.logger.info("DietPlanGenerator: Using AI provider: #{AIService.provider}")

    response = AIService.call(
      [
        {
          role: 'user',
          content: generate_prompt(findings, analysis)
        }
      ],
      max_tokens: 4096
    )

    Rails.logger.info("DietPlanGenerator: Got response: #{response[0..100] if response}")

    begin
      parsed_plan = JSON.parse(response || '{}')
      Rails.logger.info("DietPlanGenerator: Parsed plan keys: #{parsed_plan.keys}")
    rescue JSON::ParserError => e
      Rails.logger.warn("DietPlanGenerator: JSON parse error: #{e.message}, using fallback")
      parsed_plan = generate_fallback_plan(analysis)
    end

    # Create diet plan record
    diet_plan = DietPlan.create(
      user_id: user.id,
      report_id: report.id,
      title: parsed_plan['title'] || 'Personalized Nutrition Plan',
      description: parsed_plan['description'] || '',
      diet_type: map_diet_type(parsed_plan['diet_type']),
      difficulty_level: map_difficulty(parsed_plan['difficulty_level']),
      daily_calories: parsed_plan['daily_calories'] || 2000,
      macro_breakdown: (parsed_plan['macro_breakdown'] || {}).to_json,
      foods_to_eat: (parsed_plan['foods_to_eat'] || []).to_json,
      foods_to_avoid: (parsed_plan['foods_to_avoid'] || []).to_json,
      sample_meals: (parsed_plan['sample_meals'] || []).to_json,
      health_tips: parsed_plan['health_tips'] || ''
    )

    Rails.logger.info("DietPlanGenerator: Created diet plan #{diet_plan.id}")
    diet_plan
  rescue StandardError => e
    Rails.logger.error("Diet plan generation failed: #{e.message}")
    Rails.logger.error(e.backtrace.join("\n"))
    nil
  end

  private

  def self.generate_fallback_plan(analysis)
    {
      'title' => 'Personalized Health & Nutrition Plan',
      'description' => 'Based on your medical analysis, this plan provides balanced nutrition guidance. Please consult with a healthcare provider for personalized dietary advice.',
      'diet_type' => 'balanced',
      'difficulty_level' => 'beginner',
      'daily_calories' => 2000,
      'macro_breakdown' => {
        'protein_percent' => 30,
        'carbs_percent' => 45,
        'fat_percent' => 25
      },
      'foods_to_eat' => [
        { 'name' => 'Leafy Greens', 'reason' => 'Rich in nutrients and low in calories', 'servings_per_week' => 7 },
        { 'name' => 'Lean Proteins', 'reason' => 'Essential for muscle maintenance', 'servings_per_week' => 5 },
        { 'name' => 'Whole Grains', 'reason' => 'Good source of fiber', 'servings_per_week' => 5 }
      ],
      'foods_to_avoid' => [
        { 'name' => 'Processed Foods', 'reason' => 'Often high in sodium and added sugars' },
        { 'name' => 'Sugary Drinks', 'reason' => 'Contribute to weight gain and blood sugar issues' }
      ],
      'sample_meals' => [
        { 'meal_type' => 'Breakfast', 'description' => 'Oatmeal with berries and nuts', 'calories' => 350, 'macros' => { 'protein' => 10, 'carbs' => 50, 'fat' => 8 } },
        { 'meal_type' => 'Lunch', 'description' => 'Grilled chicken with mixed vegetables and rice', 'calories' => 500, 'macros' => { 'protein' => 35, 'carbs' => 50, 'fat' => 10 } },
        { 'meal_type' => 'Dinner', 'description' => 'Baked fish with sweet potato and vegetables', 'calories' => 450, 'macros' => { 'protein' => 40, 'carbs' => 40, 'fat' => 12 } },
        { 'meal_type' => 'Snacks', 'description' => 'Nuts, yogurt, and fruit', 'calories' => 200, 'macros' => { 'protein' => 8, 'carbs' => 25, 'fat' => 7 } }
      ],
      'health_tips' => "1. Stay hydrated - drink plenty of water\n2. Maintain regular exercise routine\n3. Keep meals consistent and balanced\n4. Monitor portion sizes\n5. Consult healthcare provider for personalized advice"
    }
  end

  def self.generate_prompt(findings, analysis)
    findings_text = if findings.any?
      findings.map do |f|
        "#{f.test_name}: #{f.test_value} #{f.unit} (normal: #{f.reference_min}-#{f.reference_max})"
      end.join("\n")
    else
      "No specific lab values available"
    end

    <<~PROMPT
      Based on this medical report, create a personalized nutrition and lifestyle plan.

      Medical Findings:
      #{findings_text}

      Medical Analysis:
      #{analysis.analysis_text}

      Return ONLY valid JSON with this exact format (no markdown):
      {
        "title": "Personalized Nutrition Plan for [Condition]",
        "description": "Detailed description of why this diet plan is recommended",
        "diet_type": "balanced|low_sodium|low_sugar|low_cholesterol|high_protein|low_carb|mediterranean|keto",
        "difficulty_level": "beginner|intermediate|advanced",
        "daily_calories": 2000,
        "macro_breakdown": {
          "protein_percent": 30,
          "carbs_percent": 45,
          "fat_percent": 25
        },
        "foods_to_eat": [
          {"name": "Salmon", "reason": "High in Omega-3, helps lower cholesterol", "servings_per_week": 2},
          {"name": "Broccoli", "reason": "Low sodium, high fiber", "servings_per_week": 5}
        ],
        "foods_to_avoid": [
          {"name": "Processed meats", "reason": "High sodium and saturated fat"},
          {"name": "Sugary drinks", "reason": "High sugar, contributes to elevated blood glucose"}
        ],
        "sample_meals": [
          {
            "meal_type": "Breakfast",
            "description": "Oatmeal with berries and almonds",
            "calories": 350,
            "macros": {"protein": 12, "carbs": 45, "fat": 10}
          },
          {
            "meal_type": "Lunch",
            "description": "Grilled chicken with quinoa and roasted vegetables",
            "calories": 500,
            "macros": {"protein": 35, "carbs": 50, "fat": 12}
          },
          {
            "meal_type": "Dinner",
            "description": "Baked salmon with sweet potato and green beans",
            "calories": 550,
            "macros": {"protein": 40, "carbs": 55, "fat": 15}
          },
          {
            "meal_type": "Snacks",
            "description": "Greek yogurt with honey, almonds, fruit",
            "calories": 300,
            "macros": {"protein": 15, "carbs": 35, "fat": 8}
          }
        ],
        "health_tips": "1. Drink 8-10 glasses of water daily\n2. Prepare meals at home to control sodium\n3. Read food labels carefully\n4. Eat slowly and mindfully\n5. Keep a food diary to track progress"
      }

      Create a comprehensive, personalized diet plan based on the lab values and analysis.
      Include specific foods with reasons, sample daily meals with calorie counts, and actionable health tips.

      Important: Return ONLY JSON, no other text.
    PROMPT
  end

  def self.map_diet_type(type_str)
    case type_str&.downcase
    when 'low_sodium'
      1
    when 'low_sugar'
      2
    when 'low_cholesterol'
      3
    when 'high_protein'
      4
    when 'low_carb'
      5
    when 'mediterranean'
      6
    when 'keto'
      7
    else
      0 # balanced
    end
  end

  def self.map_difficulty(difficulty_str)
    case difficulty_str&.downcase
    when 'intermediate'
      1
    when 'advanced'
      2
    else
      0 # beginner
    end
  end
end
