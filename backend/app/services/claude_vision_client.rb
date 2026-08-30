class ClaudeVisionClient
  def self.extract_text(file_content, mime_type)
    raise ClaudeVisionError, "file_content cannot be nil or empty" if file_content.blank?
    raise ClaudeVisionError, "mime_type cannot be nil or empty" if mime_type.blank?

    base64_content = Base64.strict_encode64(file_content)
    client = AnthropicClientFactory.client

    response = client.messages.create(
      model: "claude-opus-5",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mime_type,
                data: base64_content
              }
            },
            {
              type: "text",
              text: "Extract all text and medical test results from this medical report. Return the exact text as it appears."
            }
          ]
        }
      ]
    )

    # Handle both ThinkingBlock and TextBlock responses
    text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
    text_block&.text || response.content.last.text
  rescue StandardError => e
    Rails.logger.error("Claude Vision error in extract_text: #{e.message}")
    raise ClaudeVisionError, "Failed to extract text from document: #{e.message}"
  end

  def self.extract_labs(extracted_text)
    raise ClaudeVisionError, "extracted_text cannot be nil or empty" if extracted_text.blank?

    client = AnthropicClientFactory.client

    response = client.messages.create(
      model: "claude-opus-5",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: <<~PROMPT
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
            #{extracted_text}
          PROMPT
        }
      ]
    )

    # Handle both ThinkingBlock and TextBlock responses
    text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
    response_text = text_block&.text || response.content.last.text

    json_response = JSON.parse(response_text)
    json_response["findings"]
  rescue JSON::ParserError => e
    Rails.logger.error("JSON parsing error in extract_labs: #{e.message}")
    raise ClaudeVisionError, "Failed to parse Claude's JSON response: #{e.message}"
  rescue StandardError => e
    Rails.logger.error("Unexpected error in extract_labs: #{e.message}")
    raise ClaudeVisionError, "Unexpected error during lab extraction: #{e.message}"
  end
end
