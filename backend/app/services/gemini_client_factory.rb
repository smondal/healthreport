# Factory for creating Gemini API clients
class GeminiClientFactory
  def self.api_key
    # Load environment from .env if not already loaded
    load_env_file

    # First try Service Account credentials (GOOGLE_APPLICATION_CREDENTIALS)
    credentials_path = ENV['GOOGLE_APPLICATION_CREDENTIALS']
    if credentials_path.present?
      # Use Service Account - Rails will handle this automatically
      # Set up Google auth with the credentials file
      setup_google_auth(credentials_path)
      return nil # Service Account doesn't need API key return
    end

    # Fall back to API key if Service Account not configured
    api_key = ENV['GEMINI_API_KEY']
    raise "Either GOOGLE_APPLICATION_CREDENTIALS or GEMINI_API_KEY must be set" unless api_key.present?

    api_key
  end

  private

  def self.setup_google_auth(credentials_path)
    full_path = Rails.root.join(credentials_path)

    unless File.exist?(full_path)
      raise "Google credentials file not found at: #{full_path}"
    end

    # Set the environment variable for Google SDK
    ENV['GOOGLE_APPLICATION_CREDENTIALS'] = full_path.to_s
    Rails.logger.info("Google credentials loaded from: #{full_path}")
  end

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
