class DietPlanGenerator
  def self.generate(report_id)
    report = MedicalReport.find(report_id)
    findings = report.report_findings
    analysis = report.report_analysis
    user = report.user

    return if analysis.blank? || findings.blank?

    client = AnthropicClientFactory.client

    # Generate diet plan
    response = client.messages.create(
      model: 'claude-opus-5',
      max_tokens: 3000,
      messages: [
        {
          role: 'user',
          content: generate_prompt(findings, analysis)
        }
      ]
    ).content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }&.text

    parsed_plan = JSON.parse(response || '{}')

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

    diet_plan
  rescue StandardError => e
    Rails.logger.error("Diet plan generation failed: #{e.message}")
    nil
  end

  private

  def self.generate_prompt(findings, analysis)
    findings_text = findings.map do |f|
      "#{f.test_name}: #{f.test_value} #{f.unit} (normal: #{f.reference_min}-#{f.reference_max})"
    end.join("\n")

    <<~PROMPT
      Based on these medical lab results, create a personalized nutrition plan.

      Lab Results:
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
