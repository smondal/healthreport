# AI Service Facade - Main entry point for all AI operations
# Routes to appropriate AI provider based on ENV['AI_PROVIDER']
class AIService
  # Get the configured AI provider
  def self.provider
    ENV['AI_PROVIDER'] || 'claude'
  end

  # Call AI for text generation
  # @param messages [Array<Hash>] Messages in format: [{role: 'user', content: '...'}]
  # @param model [String] Model name (Claude only, Gemini uses default)
  # @param max_tokens [Integer] Max tokens in response (default: 1024)
  def self.call(messages, model: nil, max_tokens: 1024)
    TextGenerator.call(messages, model: model, max_tokens: max_tokens)
  end

  # Get configured provider's client
  def self.client
    case provider.downcase
    when 'gemini'
      GeminiClientFactory.api_key
    when 'claude'
      ClaudeClientFactory.client
    when 'ollama'
      ENV['OLLAMA_URL'] || 'http://localhost:11434'
    else
      raise "Unknown AI provider: #{provider}"
    end
  end
end
