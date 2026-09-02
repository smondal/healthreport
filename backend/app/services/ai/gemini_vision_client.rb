module Ai
  class GeminiVisionClient < BaseVisionClient
    require 'net/http'
    require 'uri'
    require 'json'

    def self.extract_text(file_content, mime_type)
      validate_params(file_content, mime_type)

      api_key = ENV['GEMINI_API_KEY']
      raise ClaudeVisionError, "GEMINI_API_KEY environment variable is not set" if api_key.blank?

      base64_content = Base64.strict_encode64(file_content)

      payload = {
        contents: [
          {
            parts: [
              {
                text: EXTRACTION_PROMPT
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

      make_request(api_key, payload)
    rescue StandardError => e
      handle_error(e, "Gemini text extraction")
    end

    def self.extract_labs(extracted_text)
      raise ClaudeVisionError, "extracted_text cannot be nil or empty" if extracted_text.blank?

      api_key = ENV['GEMINI_API_KEY']
      raise ClaudeVisionError, "GEMINI_API_KEY environment variable is not set" if api_key.blank?

      prompt = "#{LAB_PARSING_PROMPT}#{extracted_text}"

      payload = {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          maxOutputTokens: 1024
        }
      }

      response_text = make_request(api_key, payload)
      parse_json_response(response_text)
    rescue StandardError => e
      handle_error(e, "Gemini lab extraction")
    end

    private

    def self.make_request(api_key, payload)
      uri = build_uri(api_key)
      http = Net::HTTP.new(uri.host, uri.port)
      http.use_ssl = true

      request = build_request(uri, api_key)
      request.body = JSON.generate(payload)

      response = http.request(request)
      handle_response(response)
    end

    def self.build_uri(api_key)
      URI("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-latest:generateContent?key=#{api_key}")
    end

    def self.build_request(uri, api_key)
      request = Net::HTTP::Post.new(uri.path + "?key=#{api_key}")
      request['Content-Type'] = 'application/json'
      request
    end

    def self.handle_response(response)
      result = JSON.parse(response.body)

      if response.code != '200'
        error_msg = result['error']&.dig('message') || "Gemini API error: #{response.code}"
        raise ClaudeVisionError, error_msg
      end

      result.dig('candidates', 0, 'content', 'parts', 0, 'text') || ''
    end

    def self.parse_json_response(response_text)
      json_response = JSON.parse(response_text)
      json_response["findings"]
    rescue JSON::ParserError => e
      Rails.logger.error("JSON parsing error in Gemini response: #{e.message}")
      raise ClaudeVisionError, "Failed to parse Gemini's JSON response: #{e.message}"
    end
  end
end
