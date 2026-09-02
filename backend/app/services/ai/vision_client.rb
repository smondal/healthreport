module Ai
  class VisionClient
    def self.extract_text(file_content, mime_type)
      provider_client.extract_text(file_content, mime_type)
    end

    def self.extract_labs(extracted_text)
      provider_client.extract_labs(extracted_text)
    end

    private

    def self.provider_client
      provider = (ENV['AI_PROVIDER'] || 'claude').downcase

      case provider
      when 'gemini'
        GeminiVisionClient
      when 'claude'
        ClaudeVisionClient
      else
        raise ClaudeVisionError, "Unknown AI provider: #{provider}"
      end
    end
  end
end
