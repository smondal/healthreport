module TextGenerator
  class Ollama < Base
    def self.call(messages, model: nil, max_tokens: 1024)
      validate_params(messages)

      model ||= ENV['OLLAMA_MODEL'] || 'mistral'
      url = ENV['OLLAMA_URL'] || 'http://localhost:11434'

      # Convert messages to prompt format
      prompt = format_prompt(messages)

      # Make request to Ollama
      uri = URI("#{url}/api/generate")
      http = Net::HTTP.new(uri.host, uri.port)
      http.read_timeout = 300  # 5 minutes timeout for slow local models

      request = Net::HTTP::Post.new(uri)
      request['Content-Type'] = 'application/json'
      request.body = {
        model: model,
        prompt: prompt,
        stream: false,
        num_predict: max_tokens,
        temperature: 0.7
      }.to_json

      response = http.request(request)

      unless response.is_a?(Net::HTTPSuccess)
        raise "Ollama API error: #{response.code} - #{response.body}"
      end

      data = JSON.parse(response.body)
      data['response'] || ''
    rescue StandardError => e
      handle_error(e, "Ollama text generation")
    end

    private

    def self.format_prompt(messages)
      # Convert message format for Ollama
      formatted = messages.map do |msg|
        role = msg['role'].upcase
        content = msg['content']
        "#{role}: #{content}"
      end.join("\n\n")

      # Add instruction for output
      formatted + "\n\nASSISTANT:"
    end
  end
end
