# AI Text Generation Service - Routes to configured provider (Claude, Gemini, or Ollama)
class TextGenerator
  def self.call(messages, model: nil, max_tokens: 1024)
    provider.call(messages, model: model, max_tokens: max_tokens)
  end

  private

  def self.provider
    ai_provider = (ENV['AI_PROVIDER'] || 'claude').downcase

    case ai_provider
    when 'gemini'
      TextGenerator::Gemini
    when 'claude'
      TextGenerator::Claude
    when 'ollama'
      TextGenerator::Ollama
    else
      raise "Unknown AI provider: #{ai_provider}"
    end
  end
end
