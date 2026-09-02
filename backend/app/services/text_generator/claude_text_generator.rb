module TextGenerator
  class Claude < Base
    def self.call(messages, model: nil, max_tokens: 1024)
      validate_params(messages)

      client = ClaudeClientFactory.client
      model ||= 'claude-opus-5'

      response = client.messages.create(
        model: model,
        max_tokens: max_tokens,
        messages: messages
      )

      extract_text_from_response(response, Anthropic::Models::TextBlock)
    rescue StandardError => e
      handle_error(e, "Claude text generation")
    end
  end
end
