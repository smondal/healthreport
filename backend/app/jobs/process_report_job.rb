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
      extracted_text = ClaudeVisionClient.extract_text(file_content, mime_type)

      # Parse labs (hardcoded patterns + Claude fallback)
      findings = LabParser.parse(extracted_text)
      if findings.length < 3
        findings = ClaudeVisionClient.extract_labs(extracted_text)
      end

      # Store findings in database
      ReportFinding.create_batch(report.id, findings)

      # Calculate trends
      TrendCalculator.calculate(report.user, findings)

      # Generate analysis using Claude
      analysis = generate_analysis(extracted_text, findings)

      Rails.logger.info("Creating report analysis with: text_length=#{analysis[:summary]&.length}, text_blank=#{analysis[:summary].blank?}")
      Rails.logger.info("Analysis hash keys: #{analysis.keys.inspect}")

      report.create_report_analysis!(
        analysis_text: analysis[:summary],
        possible_conditions: analysis[:conditions].to_json,
        urgency_recommendation: analysis[:urgency],
        risk_level: map_urgency_to_risk(analysis[:urgency])
      )

      # Mark report as completed
      report.update(processing_status: 'completed', processed_at: Time.current)
      job_record.mark_completed!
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
    client = AnthropicClientFactory.client

    response = client.messages.create(
      model: 'claude-opus-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: generate_analysis_prompt(extracted_text, findings)
        }
      ]
    )

    begin
      # Handle both ThinkingBlock and TextBlock responses
      text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }

      unless text_block
        Rails.logger.warn("No TextBlock found in response, types: #{response.content.map(&:class)}")
        return {
          summary: 'Unable to generate analysis at this time.',
          conditions: [],
          urgency: 'routine'
        }
      end

      response_text = text_block.text
      Rails.logger.info("Analysis response text: #{response_text[0..500]}")

      parsed = JSON.parse(response_text)
      summary = parsed['summary']
      Rails.logger.info("Parsed analysis: summary_class=#{summary.class}, summary_length=#{summary&.length}, summary_blank=#{summary.blank?}")
      Rails.logger.info("Summary value (first 100 chars): #{summary&.[](0..100)}")

      parsed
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

      Important: Return ONLY JSON, no other text.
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
