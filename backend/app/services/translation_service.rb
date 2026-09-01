class TranslationService
  SUPPORTED_LANGUAGES = {
    'english' => 'English',
    'hindi' => 'Hindi',
    'bengali' => 'Bengali'
  }.freeze

  # Simple cache to avoid re-translating same texts
  @@translation_cache = {}

  def self.translate(text, target_language)
    return text if target_language == 'english' || text.blank?
    return text unless SUPPORTED_LANGUAGES.key?(target_language)

    # Check cache first
    cache_key = "#{target_language}:#{text}"
    return @@translation_cache[cache_key] if @@translation_cache.key?(cache_key)

    begin
      response = AIService.call(
        [
          {
            role: 'user',
            content: "Translate to #{SUPPORTED_LANGUAGES[target_language]} only (no explanation): #{text}"
          }
        ],
        max_tokens: 500
      )

      result = response.is_a?(String) ? response : response
      # Cache the result
      @@translation_cache[cache_key] = result
      result
    rescue StandardError => e
      Rails.logger.warn("Translation failed for '#{text}': #{e.message}")
      text # Return original text on error
    end
  end

  def self.translate_report_analysis(analysis, target_language)
    return analysis if target_language == 'english' || analysis.blank?

    {
      summary: translate(analysis.analysis_text, target_language),
      urgency: analysis.urgency_recommendation,
      possible_conditions: translate_conditions(analysis.possible_conditions, target_language)
    }
  end

  def self.translate_diet_plan(diet_plan, target_language)
    return diet_plan if target_language == 'english' || diet_plan.blank?

    {
      id: diet_plan.id,
      title: translate(diet_plan.title, target_language),
      description: translate(diet_plan.description, target_language),
      diet_type: diet_plan.diet_type,
      difficulty_level: diet_plan.difficulty_level,
      daily_calories: diet_plan.daily_calories,
      macro_breakdown: JSON.parse(diet_plan.macro_breakdown || '{}'),
      foods_to_eat: translate_food_list(JSON.parse(diet_plan.foods_to_eat || '[]'), target_language),
      foods_to_avoid: translate_food_list(JSON.parse(diet_plan.foods_to_avoid || '[]'), target_language),
      sample_meals: translate_meals(JSON.parse(diet_plan.sample_meals || '[]'), target_language),
      health_tips: translate(diet_plan.health_tips, target_language),
      created_at: diet_plan.created_at
    }
  end

  private

  def self.translate_conditions(conditions_json, target_language)
    return conditions_json if conditions_json.blank?

    conditions = JSON.parse(conditions_json) rescue []
    conditions.map do |condition|
      {
        name: translate(condition['name'] || condition[:name], target_language),
        description: translate(condition['description'] || condition[:description], target_language),
        likelihood: condition['likelihood'] || condition[:likelihood]
      }
    end.to_json
  end

  def self.translate_food_list(foods, target_language)
    foods.map do |food|
      {
        name: translate(food['name'], target_language),
        reason: translate(food['reason'], target_language),
        servings_per_week: food['servings_per_week']
      }
    end
  end

  def self.translate_meals(meals, target_language)
    meals.map do |meal|
      {
        meal_type: translate(meal['meal_type'], target_language),
        description: translate(meal['description'], target_language),
        calories: meal['calories'],
        macros: meal['macros']
      }
    end
  end
end
