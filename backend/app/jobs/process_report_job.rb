class ProcessReportJob < ApplicationJob
  queue_as :default

  # 30-minute timeout
  sidekiq_options lock: { type: :until_executed, on_conflict: :log }, lock_timeout: 30.minutes

  def perform(report_id)
    report = MedicalReport.find(report_id)
    job_record = report.report_processing_jobs.find_or_create_by(status: 'pending')

    begin
      job_record.mark_processing!

      # Skip all AI processing if user opted out or it's a prescription
      if report.skip_ai_analysis || report.report_type == 'general' || report.report_type.nil? || report.report_type.blank?
        report.update(
          processing_status: 'completed',
          processed_at: Time.current
        )
        job_record.mark_completed!
        ReportCompletionMailer.report_completed(report.id).deliver_later
        return
      end

      # Download file from R2 ONLY for Lab/Imaging reports
      file_content = R2Client.get(report.file_key)
      mime_type = mime_type_for_file(report.filename)

      # Extract text from medical report using configured AI provider
      extracted_text = ReportAnalyzer.extract_text(file_content, mime_type)

      # SKIP auto-detection if explicitly marked as 'general' (Prescription)
      # Only auto-detect if report_type is nil or empty
      if report.report_type.nil? || report.report_type.blank?
        detect_and_set_report_type(report, extracted_text)
      end

      # Check if this is a prescription/document (no lab data to analyze)
      is_prescription_only = is_prescription_or_note?(report.report_type, extracted_text)

      if is_prescription_only
        # For prescriptions/notes: just store the document, skip analysis
        Rails.logger.info("Prescription/note detected for report #{report.id} - skipping analysis")
        report.update(
          processing_status: 'completed',
          processed_at: Time.current
        )
      else
        # For lab reports with data: perform full analysis
        begin
          # Parse labs (hardcoded patterns + AI provider fallback)
          findings = LabParser.parse(extracted_text)
          if findings.length < 3
            findings = ReportAnalyzer.extract_labs(extracted_text)
          end

          # Store findings in database
          ReportFinding.create_batch(report.id, findings)

          # Calculate trends
          TrendCalculator.calculate(report.user, findings)

          # Generate analysis using AI and track cost
          analysis, api_cost = generate_analysis_with_cost_tracking(extracted_text, findings, report.user)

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
        rescue StandardError => e
          # If AI analysis fails (quota exceeded, API down, etc), skip it gracefully
          Rails.logger.warn("Analysis failed for report #{report.id}: #{e.message}")

          # Still store the extracted findings if we have them
          if defined?(findings) && findings.any?
            ReportFinding.create_batch(report.id, findings)
          end
        end

        # Mark report as completed (with or without full analysis)
        report.update(processing_status: 'completed', processed_at: Time.current)
      end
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

  def generate_analysis_with_cost_tracking(extracted_text, findings, user)
    analysis = generate_analysis(extracted_text, findings)

    # Track API cost (~$0.03-0.05 per analysis)
    api_cost = 0.04
    user.add_api_cost(api_cost)
    user.increment_analysis_count

    Rails.logger.info("📊 Analysis cost tracked: $#{api_cost.round(2)} for user #{user.email}")

    [analysis, api_cost]
  rescue StandardError => e
    Rails.logger.error("Error in cost tracking: #{e.message}")
    [{
      summary: 'Unable to generate analysis at this time.',
      conditions: [],
      urgency: 'routine'
    }, 0.0]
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

  def is_prescription_or_note?(report_type, extracted_text)
    # Check if this is a prescription or doctor's note (text-only, no lab data)
    # NOTE: 'general' type = Prescription (no analysis required)

    return true if report_type == 'general' || report_type.nil?

    # Check for lab data patterns in text
    has_lab_data = extracted_text.match?(/\d+\.?\d*\s*(mg|g|mmol|mL|IU|%|gm\/dL|mg\/dL|ng\/mL|μIU|mIU)/i)

    # If it's marked as 'lab' or 'imaging' but has no actual data, it might be a note
    if !has_lab_data && (report_type == 'lab' || report_type == 'imaging')
      # Additional check: see if it looks like a prescription/note
      extracted_text.match?(/prescription|prescribed|dosage|take|medication|patient report|doctor note|medical summary|discharge/i)
    else
      false
    end
  end

  def detect_and_set_report_type(report, extracted_text)
    # Use AI to detect report type from extracted text
    prompt = <<~PROMPT
      Analyze this medical report text and determine what type it is.
      Return ONLY the type as one word: "lab", "imaging", or "general"

      Medical Report:
      #{extracted_text.first(1000)}
    PROMPT

    response_text = AIService.call(
      [
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 50
    )

    detected_type = response_text.strip.downcase
    valid_types = ['lab', 'imaging', 'general']

    if valid_types.include?(detected_type)
      report.update(report_type: detected_type)
      Rails.logger.info("Auto-detected report type as '#{detected_type}' for report #{report.id}")
    else
      Rails.logger.warn("Could not auto-detect report type for report #{report.id}, keeping as 'general'")
    end
  rescue StandardError => e
    Rails.logger.error("Error auto-detecting report type: #{e.message}")
    # Gracefully fall back to 'general' if detection fails
  end
end
