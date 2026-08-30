class RecommendationGenerator
  def self.generate(report_id)
    report = MedicalReport.find(report_id)
    findings = report.report_findings
    analysis = report.report_analysis
    user = report.user

    # Skip if no analysis
    return if analysis.blank?

    client = AnthropicClientFactory.client

    # Generate recommendations
    recommendations = client.messages.create(
      model: 'claude-opus-5',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: generate_prompt(findings, analysis)
        }
      ]
    ).content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }&.text

    # Parse recommendations
    parsed_recs = JSON.parse(recommendations || '{"recommendations": []}')

    # Save recommendations
    (parsed_recs['recommendations'] || []).each do |rec|
      HealthRecommendation.create(
        user_id: user.id,
        recommendation_type: rec['type'] || 'general',
        category: rec['category'],
        text: rec['text'],
        urgency: map_urgency(rec['urgency'])
      )
    end
  rescue StandardError => e
    Rails.logger.error("Recommendation generation failed: #{e.message}")
  end

  private

  def self.generate_prompt(findings, analysis)
    findings_text = findings.map do |f|
      "#{f.test_name}: #{f.test_value} #{f.unit} (ref: #{f.reference_min}-#{f.reference_max})"
    end.join("\n")

    <<~PROMPT
      Based on these medical lab results and analysis, generate personalized health recommendations.

      Lab Results:
      #{findings_text}

      Analysis Summary:
      #{analysis.analysis_text}

      Return ONLY valid JSON with this exact format (no markdown):
      {
        "recommendations": [
          {
            "type": "lifestyle|dietary|medical_followup|general",
            "category": "diet|exercise|lifestyle|medical|monitoring",
            "text": "Specific actionable recommendation",
            "urgency": "low|medium|high|critical"
          }
        ]
      }

      Generate 5-8 specific, actionable recommendations based on the lab values and analysis.
      Include dietary advice, exercise recommendations, lifestyle changes, and any medical follow-ups needed.
      Prioritize by urgency.

      Important: Return ONLY JSON, no other text.
    PROMPT
  end

  def self.map_urgency(urgency_str)
    case urgency_str&.downcase
    when 'critical'
      3
    when 'high'
      2
    when 'medium'
      1
    else
      0
    end
  end
end
