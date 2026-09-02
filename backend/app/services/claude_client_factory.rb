# Factory for creating Claude API clients
class ClaudeClientFactory
  def self.client
    # Ensure .env is loaded
    load_env_file

    api_key = ENV['ANTHROPIC_API_KEY']
    raise "ANTHROPIC_API_KEY environment variable is not set" unless api_key.present?

    Anthropic::Client.new(api_key: api_key)
  end

  private

  def self.load_env_file
    env_file = Rails.root.join('.env')
    return unless File.exist?(env_file)

    # Load .env file variables into ENV
    File.readlines(env_file).each do |line|
      line.strip!
      next if line.empty? || line.start_with?('#')

      key, value = line.split('=', 2)
      next unless key && value

      # Remove quotes if present
      value = value.gsub(/^["']|["']$/, '')

      ENV[key] = value unless ENV.key?(key)
    end
  end
end
