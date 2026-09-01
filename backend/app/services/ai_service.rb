class AIService
  # Get the configured AI provider
  def self.client
    provider = ENV['AI_PROVIDER'] || 'claude'

    case provider.downcase
    when 'gemini'
      require 'google/generative_ai'
      init_gemini_client
    when 'claude'
      AnthropicClientFactory.client
    else
      raise "Unknown AI provider: #{provider}"
    end
  end

  # Check which provider is configured
  def self.provider
    ENV['AI_PROVIDER'] || 'claude'
  end

  # Call appropriate API based on provider
  def self.call(messages, model: nil, max_tokens: 1024)
    provider = ENV['AI_PROVIDER'] || 'claude'

    case provider.downcase
    when 'gemini'
      call_gemini(messages, max_tokens: max_tokens)
    when 'claude'
      call_claude(messages, model: model, max_tokens: max_tokens)
    else
      raise "Unknown AI provider: #{provider}"
    end
  end

  private

  def self.init_gemini_client
    api_key = ENV['GEMINI_API_KEY']
    raise 'GEMINI_API_KEY environment variable is not set' if api_key.blank?

    Google::GenerativeAI::Client.new(api_key: api_key)
  end

  def self.call_claude(messages, model: nil, max_tokens: 1024)
    client = AnthropicClientFactory.client
    model ||= 'claude-opus-5'

    response = client.messages.create(
      model: model,
      max_tokens: max_tokens,
      messages: messages
    )

    # Extract text from TextBlock
    text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
    text_block&.text || ''
  end

  def self.call_gemini(messages, max_tokens: 1024)
    client = init_gemini_client

    # Convert Claude message format to Gemini format
    content_parts = []
    messages.each do |msg|
      if msg[:role] == 'user'
        content_parts << { text: msg[:content] }
      end
    end

    response = client.generate_content(
      contents: [
        {
          role: 'user',
          parts: content_parts
        }
      ],
      generationConfig: {
        maxOutputTokens: max_tokens,
        temperature: 0.7
      }
    )

    # Extract text from response
    response.candidates&.first&.content&.parts&.first&.text || ''
  end
end
