class OllamaClient
  BASE_URL = ENV['OLLAMA_URL'] || 'http://localhost:11434'
  MODEL = ENV['OLLAMA_MODEL'] || 'mistral'

  def self.generate(messages, max_tokens: 1024)
    uri = URI("#{BASE_URL}/api/generate")
    http = Net::HTTP.new(uri.host, uri.port)

    # Convert messages to prompt format
    prompt = format_prompt(messages)

    request = Net::HTTP::Post.new(uri)
    request['Content-Type'] = 'application/json'
    request.body = {
      model: MODEL,
      prompt: prompt,
      stream: false,
      num_predict: max_tokens
    }.to_json

    response = http.request(request)
    data = JSON.parse(response.body)
    data['response']
  rescue StandardError => e
    Rails.logger.error("Ollama error: #{e.message}")
    nil
  end

  private

  def self.format_prompt(messages)
    messages.map do |msg|
      "#{msg['role'].upcase}: #{msg['content']}"
    end.join("\n\n")
  end
end
