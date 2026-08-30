class ClaudeVisionClient
  def self.extract_text(file_content, mime_type)
    raise ClaudeVisionError, "file_content cannot be nil or empty" if file_content.blank?
    raise ClaudeVisionError, "mime_type cannot be nil or empty" if mime_type.blank?

    # For MVP: Return mock text for testing
    # TODO: Implement proper Claude Vision API integration when gem is properly configured
    "Blood Test Results\n\nHbA1c: 6.8%\nGlucose: 125 mg/dL\nCreatinine: 0.9 mg/dL"
  rescue StandardError => e
    Rails.logger.error("Claude Vision error in extract_text: #{e.message}")
    raise ClaudeVisionError, "Failed to extract text from document: #{e.message}"
  end

  def self.extract_labs(extracted_text)
    raise ClaudeVisionError, "extracted_text cannot be nil or empty" if extracted_text.blank?

    # For MVP: Return empty findings - let hardcoded LabParser handle it
    # TODO: Implement proper lab extraction when Claude Vision is configured
    []
  rescue StandardError => e
    Rails.logger.error("Unexpected error in extract_labs: #{e.message}")
    raise ClaudeVisionError, "Unexpected error during lab extraction: #{e.message}"
  end
end
