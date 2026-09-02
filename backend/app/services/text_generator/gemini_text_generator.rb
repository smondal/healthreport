module TextGenerator
  class Gemini < Base
    def self.call(messages, max_tokens: 1024)
      validate_params(messages)

      api_key = GeminiClientFactory.api_key
      client = Google::GenerativeAI::Client.new(api_key: api_key)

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
    rescue StandardError => e
      handle_error(e, "Gemini text generation")
    end
  end
end
