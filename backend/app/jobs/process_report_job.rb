require_relative '../services/ai_vision_client'

class ProcessReportJob < ApplicationJob
  queue_as :default

  # 30-minute timeout
  sidekiq_options lock: { type: :until_executed, on_conflict: :log }, lock_timeout: 30.minutes

  def perform(report_id)
    report = MedicalReport.find(report_id)
    job_record = report.report_processing_jobs.find_or_create_by(status: 'pending')

    begin
      job_record.mark_processing!

      # Download file from R2
      file_content = R2Client.get(report.file_key)
      mime_type = mime_type_for_file(report.filename)

      # Extract text using Claude Vision
      extracted_text = AIVisionClient.extract_text(file_content, mime_type)

      # Parse labs (hardcoded patterns + Claude fallback)
      findings = LabParser.parse(extracted_text)
      if findings.length < 3
        findings = AIVisionClient.extract_labs(extracted_text)
      end

      # Store findings in database
      ReportFinding.create_batch(report.id, findings)

      # Calculate trends
      TrendCalculator.calculate(report.user, findings)

      # Generate analysis using Claude
      analysis = generate_analysis(extracted_text, findings)

      report.create_report_analysis!(
        analysis_text: analysis[:summary],
        possible_conditions: analysis[:conditions].to_json,
        urgency_recommendation: analysis[:urgency],
        risk_level: map_urgency_to_risk(analysis[:urgency])
      )

      # Generate health recommendations
      RecommendationGenerator.generate(report.id)

      # Generate personalized diet plan
      DietPlanGenerator.generate(report.id)

      # Mark report as completed
      report.update(processing_status: 'completed', processed_at: Time.current)
      job_record.mark_completed!

      # Send completion email
      ReportCompletionMailer.report_completed(report.id).deliver_later
    rescue StandardError => e
      Rails.logger.error("Report processing failed for report #{report_id}: #{e.message}")
      Rails.logger.error(e.backtrace.join("\n"))

      job_record.mark_failed!(e.message)
      report.update(processing_status: 'failed', processing_error: e.message)

      # Re-raise to trigger Solid Queue retry
      raise e
    end
  end

  private

  def mime_type_for_file(filename)
    case File.extname(filename).downcase
    when '.pdf'
      'application/pdf'
    when '.jpg', '.jpeg'
      'image/jpeg'
    when '.png'
      'image/png'
    else
      'application/pdf'
    end
  end

  def generate_analysis(extracted_text, findings)
    # Use configured AI provider (Claude or Gemini)
    response_text = AIService.call(
      [
        {
          role: 'user',
          content: generate_analysis_prompt(extracted_text, findings)
        }
      ],
      max_tokens: 1024
    )

    begin
      Rails.logger.info("Analysis response text: #{response_text[0..500]}")

      parsed = JSON.parse(response_text)
      # Symbolize keys for consistent access
      parsed.transform_keys(&:to_sym)
    rescue JSON::ParserError => e
      Rails.logger.error("Failed to parse analysis response: #{e.message}\nResponse: #{response_text}")
      {
        summary: 'Unable to generate analysis at this time.',
        conditions: [],
        urgency: 'routine'
      }
    end
  rescue StandardError => e
    Rails.logger.error("Error generating analysis: #{e.message}\n#{e.backtrace.join("\n")}")
    {
      summary: 'Unable to generate analysis at this time.',
      conditions: [],
      urgency: 'routine'
    }
  end

  def generate_analysis_prompt(extracted_text, findings)
    findings_text = findings.map do |f|
      "#{f['test_name'] || f[:test_name]}: #{f['value'] || f[:value]} #{f['unit'] || f[:unit]}"
    end.join("\n")

    # Retrieve relevant medical knowledge using RAG
    knowledge_context = RAGRetriever.retrieve_for_findings(findings, limit: 5)

    <<~PROMPT
      Analyze these medical lab results and return ONLY valid JSON with this exact format (no markdown):
      {
        "summary": "Brief professional summary of key findings",
        "conditions": [
          {"name": "Condition name", "likelihood": 0.75, "description": "Brief explanation"}
        ],
        "urgency": "low|moderate|high|critical"
      }

      Lab Results:
      #{findings_text}

      Additional context from report:
      #{extracted_text.first(500)}

      #{knowledge_context}

      Important: Return ONLY JSON, no other text.
      Always base explanations on the knowledge provided above.
      Never make up conditions not supported by the data.
    PROMPT
  end

  def map_urgency_to_risk(urgency)
    case urgency
    when 'critical'
      'critical'
    when 'high'
      'high'
    when 'moderate'
      'moderate'
    else
      'low'
    end
  end
end
