class HealthInsightsService
  # Analyze trends and generate health insights
  # @param user [User] User whose health data to analyze
  # @param test_name [String] Optional specific test to analyze
  # @return [Hash] Insights including trend analysis, risk scoring, recommendations
  def self.generate_insights(user, test_name = nil)
    insights = {
      overall_health_status: 'stable',
      trending_metrics: [],
      risk_alerts: [],
      recommendations: [],
      improvements: [],
      concerning_trends: []
    }

    # Get all available tests for this user
    tests = TrendsService.get_available_tests(user.id)
    return insights if tests.empty?

    # Analyze each test or specific test
    tests_to_analyze = test_name ? tests.select { |t| t[:test_name] == test_name } : tests

    tests_to_analyze.each do |test|
      trend_data = TrendsService.get_test_trends(user.id, test[:test_name], nil, nil)
      next if trend_data.empty?

      analysis = analyze_metric_trend(test[:test_name], trend_data)
      
      if analysis[:risk_level] == 'high'
        insights[:concerning_trends] << analysis
      elsif analysis[:trend_direction] == 'improving'
        insights[:improvements] << analysis
      end

      insights[:trending_metrics] << analysis
    end

    # Determine overall health status
    high_risk_count = insights[:concerning_trends].length
    improving_count = insights[:improvements].length

    if high_risk_count > 2
      insights[:overall_health_status] = 'concerning'
    elsif high_risk_count > 0
      insights[:overall_health_status] = 'needs_attention'
    elsif improving_count > 2
      insights[:overall_health_status] = 'improving'
    else
      insights[:overall_health_status] = 'stable'
    end

    # Generate recommendations
    insights[:recommendations] = generate_recommendations(insights)

    insights
  end

  private

  # Analyze a single metric's trend
  def self.analyze_metric_trend(test_name, trend_data)
    return {} if trend_data.empty?

    latest = trend_data.last
    oldest = trend_data.first
    values = trend_data.map { |d| d[:value] }.compact

    return {} if values.empty?

    change = latest[:value].to_f - oldest[:value].to_f
    percent_change = (change / oldest[:value].to_f * 100).round(1) if oldest[:value] != 0

    # Determine trend direction
    trend_direction = if values.length > 2
      last_3_avg = values[-3..-1].sum / 3.0
      first_3_avg = values[0..2].sum / 3.0
      if last_3_avg < first_3_avg
        'improving'
      elsif last_3_avg > first_3_avg
        'worsening'
      else
        'stable'
      end
    else
      'stable'
    end

    # Determine risk level
    status = latest[:status]
    risk_level = if status == 'high' || status == 'low'
      trend_direction == 'worsening' ? 'high' : 'moderate'
    else
      'low'
    end

    {
      test_name: test_name,
      latest_value: latest[:value],
      unit: latest[:unit],
      reference_min: latest[:reference_min],
      reference_max: latest[:reference_max],
      status: status,
      change: change.round(2),
      percent_change: percent_change,
      trend_direction: trend_direction,
      risk_level: risk_level,
      data_points: values.length,
      avg_value: (values.sum / values.length).round(2),
      min_value: values.min.round(2),
      max_value: values.max.round(2)
    }
  end

  # Generate personalized recommendations based on insights
  def self.generate_recommendations(insights)
    recommendations = []

    insights[:concerning_trends].each do |trend|
      case trend[:test_name].downcase
      when /hba1c|glucose/
        if trend[:status] == 'high'
          recommendations << {
            type: 'diet',
            priority: 'high',
            message: '🍎 Reduce sugary foods and refined carbs. Increase fiber intake.',
            action: 'View diet recommendations'
          }
        end
      when /cholesterol|lipid|triglyceride/
        if trend[:status] == 'high'
          recommendations << {
            type: 'diet',
            priority: 'high',
            message: '🥗 Reduce saturated fats. Include more heart-healthy fats.',
            action: 'View heart-healthy diet'
          }
        end
      when /blood.pressure|bp/
        if trend[:status] == 'high'
          recommendations << {
            type: 'lifestyle',
            priority: 'high',
            message: '🏃 Increase exercise (30 min daily). Reduce salt intake.',
            action: 'Start exercise plan'
          }
        end
      when /hemoglobin|hematocrit/
        if trend[:status] == 'low'
          recommendations << {
            type: 'nutrition',
            priority: 'high',
            message: '🥩 Increase iron-rich foods: red meat, leafy greens, legumes.',
            action: 'View nutrition tips'
          }
        end
      end
    end

    insights[:improvements].each do |trend|
      recommendations << {
        type: 'encouragement',
        priority: 'low',
        message: "✨ Great job! Your #{trend[:test_name]} is improving.",
        action: 'Keep it up!'
      }
    end

    # If no specific recommendations, add general health advice
    if recommendations.empty?
      recommendations << {
        type: 'general',
        priority: 'medium',
        message: '💪 Maintain healthy habits: balanced diet, regular exercise, adequate sleep.',
        action: 'View health tips'
      }
    end

    recommendations
  end
end
