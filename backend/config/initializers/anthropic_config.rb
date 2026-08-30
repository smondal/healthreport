# Load Anthropic API key at application startup
module AnthropicConfig
  def self.api_key
    @api_key ||= ENV['ANTHROPIC_API_KEY']
  end

  def self.client
    raise "ANTHROPIC_API_KEY environment variable is not set" unless api_key.present?
    Anthropic::Client.new(api_key: api_key)
  end
end
