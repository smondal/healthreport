# Main AI Vision Client that routes to configured provider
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
      VisionGeminiClient
    when 'claude'
      VisionClaudeClient
    else
      raise ClaudeVisionError, "Unknown AI provider: #{provider}"
    end
  end
end
