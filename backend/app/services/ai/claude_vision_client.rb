module Ai
  class ClaudeVisionClient < BaseVisionClient
    def self.extract_text(file_content, mime_type)
      validate_params(file_content, mime_type)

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
                text: EXTRACTION_PROMPT
              }
            ]
          }
        ]
      )

      extract_text_from_response(response)
    rescue StandardError => e
      handle_error(e, "Claude text extraction")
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
            content: "#{LAB_PARSING_PROMPT}#{extracted_text}"
          }
        ]
      )

      parse_json_response(response)
    rescue StandardError => e
      handle_error(e, "Claude lab extraction")
    end

    private

    def self.extract_text_from_response(response)
      text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
      text_block&.text || response.content.last.text
    end

    def self.parse_json_response(response)
      text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
      response_text = text_block&.text || response.content.last.text

      json_response = JSON.parse(response_text)
      json_response["findings"]
    rescue JSON::ParserError => e
      Rails.logger.error("JSON parsing error in Claude response: #{e.message}")
      raise ClaudeVisionError, "Failed to parse Claude's JSON response: #{e.message}"
    end
  end
end
