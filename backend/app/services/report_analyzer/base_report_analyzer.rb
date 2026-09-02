module ReportAnalyzer
  class Base
    EXTRACTION_PROMPT = "Extract all text and medical test results from this medical report. Return the exact text as it appears.".freeze

    LAB_PARSING_PROMPT = <<~PROMPT.freeze
      Parse these medical lab results into JSON.
      Return ONLY valid JSON with this exact format (no markdown):
      {
        "findings": [
          {
            "test_name": "HbA1c",
            "value": "6.8",
            "unit": "%",
            "reference_min": 4.0,
            "reference_max": 5.9
          }
        ]
      }

      Text to parse:
    PROMPT

    protected

    def self.validate_params(content, content_type)
      raise ReportAnalyzerError, "content cannot be nil or empty" if content.blank?
      raise ReportAnalyzerError, "content_type cannot be nil or empty" if content_type.blank?
    end

    def self.handle_error(error, context)
      Rails.logger.error("#{context} error: #{error.message}")
      raise ReportAnalyzerError, error.message
    end
  end
end
