class AnthropicClientFactory
  def self.client
    api_key = ENV['ANTHROPIC_API_KEY']
    raise "ANTHROPIC_API_KEY environment variable is not set" unless api_key.present?

    Anthropic::Client.new(api_key: api_key)
  end
end
