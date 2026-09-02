class AIVisionClient
  require 'net/http'
  require 'uri'
  require 'json'

  def self.extract_text(file_content, mime_type)
    raise ClaudeVisionError, "file_content cannot be nil or empty" if file_content.blank?
    raise ClaudeVisionError, "mime_type cannot be nil or empty" if mime_type.blank?

    provider = ENV['AI_PROVIDER'] || 'claude'

    if provider.downcase == 'gemini'
      extract_text_gemini(file_content, mime_type)
    else
      extract_text_claude(file_content, mime_type)
    end
  rescue StandardError => e
    Rails.logger.error("Vision extraction error in extract_text: #{e.message}")
    raise ClaudeVisionError, "Failed to extract text from document: #{e.message}"
  end

  def self.extract_labs(extracted_text)
    raise ClaudeVisionError, "extracted_text cannot be nil or empty" if extracted_text.blank?

    provider = ENV['AI_PROVIDER'] || 'claude'

    if provider.downcase == 'gemini'
      extract_labs_gemini(extracted_text)
    else
      extract_labs_claude(extracted_text)
    end
  rescue StandardError => e
    Rails.logger.error("Lab extraction error: #{e.message}")
    raise ClaudeVisionError, "Failed to parse lab results: #{e.message}"
  end

  private

  def self.extract_text_claude(file_content, mime_type)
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

    text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
    text_block&.text || response.content.last.text
  end

  def self.extract_text_gemini(file_content, mime_type)
    api_key = ENV['GEMINI_API_KEY']
    raise ClaudeVisionError, "GEMINI_API_KEY environment variable is not set" if api_key.blank?

    base64_content = Base64.strict_encode64(file_content)

    uri = URI("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-latest:generateContent?key=#{api_key}")
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true

    request = Net::HTTP::Post.new(uri.path + "?key=#{api_key}")
    request['Content-Type'] = 'application/json'

    payload = {
      contents: [
        {
          parts: [
            {
              text: "Extract all text and medical test results from this medical report. Return the exact text as it appears."
            },
            {
              inline_data: {
                mime_type: mime_type,
                data: base64_content
              }
            }
          ]
        }
      ],
      generationConfig: {
        maxOutputTokens: 2048
      }
    }

    request.body = JSON.generate(payload)

    response = http.request(request)
    result = JSON.parse(response.body)

    if response.code != '200'
      error_msg = result['error']&.dig('message') || "Gemini API error: #{response.code}"
      raise ClaudeVisionError, error_msg
    end

    result.dig('candidates', 0, 'content', 'parts', 0, 'text') || ''
  end

  def self.extract_labs_claude(extracted_text)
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

    text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
    response_text = text_block&.text || response.content.last.text

    json_response = JSON.parse(response_text)
    json_response["findings"]
  rescue JSON::ParserError => e
    Rails.logger.error("JSON parsing error in extract_labs: #{e.message}")
    raise ClaudeVisionError, "Failed to parse Claude's JSON response: #{e.message}"
  end

  def self.extract_labs_gemini(extracted_text)
    api_key = ENV['GEMINI_API_KEY']
    raise ClaudeVisionError, "GEMINI_API_KEY environment variable is not set" if api_key.blank?

    uri = URI("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-latest:generateContent?key=#{api_key}")
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = true

    request = Net::HTTP::Post.new(uri.path + "?key=#{api_key}")
    request['Content-Type'] = 'application/json'

    payload = {
      contents: [
        {
          parts: [
            {
              text: <<~PROMPT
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
        }
      ],
      generationConfig: {
        maxOutputTokens: 1024
      }
    }

    request.body = JSON.generate(payload)

    response = http.request(request)
    result = JSON.parse(response.body)

    if response.code != '200'
      error_msg = result['error']&.dig('message') || "Gemini API error: #{response.code}"
      raise ClaudeVisionError, error_msg
    end

    response_text = result.dig('candidates', 0, 'content', 'parts', 0, 'text') || ''
    json_response = JSON.parse(response_text)
    json_response["findings"]
  rescue JSON::ParserError => e
    Rails.logger.error("JSON parsing error in extract_labs_gemini: #{e.message}")
    raise ClaudeVisionError, "Failed to parse Gemini's JSON response: #{e.message}"
  end
end
