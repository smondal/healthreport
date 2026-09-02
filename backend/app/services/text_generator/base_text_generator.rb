module TextGenerator
  class Base
    protected

    def self.validate_params(messages)
      raise "messages cannot be nil or empty" if messages.blank?
    end

    def self.extract_text_from_response(response, block_type)
      text_block = response.content.find { |block| block.is_a?(block_type) }
      text_block&.text || ''
    end

    def self.handle_error(error, context)
      Rails.logger.error("#{context} error: #{error.message}")
      raise error
    end
  end
end
