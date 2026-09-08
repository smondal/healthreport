module ReportAnalyzer
  class Claude < Base
    def self.extract_text(file_content, mime_type)
      validate_params(file_content, mime_type)

      base64_content = Base64.strict_encode64(file_content)
      client = ClaudeClientFactory.client

      response = client.messages.create(
        model: "claude-opus-5",
        max_tokens: 2048,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mime_type,
                  data: base64_content
                }
              },
              {
                type: "text",
                text: EXTRACTION_PROMPT
              }
            ]
          }
        ]
      )

      extract_text_from_response(response)
    rescue StandardError => e
      handle_error(e, "Claude report extraction")
    end

    def self.extract_labs(extracted_text)
      raise ReportAnalyzerError, "extracted_text cannot be nil or empty" if extracted_text.blank?

      client = ClaudeClientFactory.client

      response = client.messages.create(
        model: "claude-opus-5",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: "#{LAB_PARSING_PROMPT}#{extracted_text}"
          }
        ]
      )

      parse_json_response(response)
    rescue StandardError => e
      handle_error(e, "Claude lab parsing")
    end

    # Generate AI analysis with RAG (Retrieval Augmented Generation)
    # Retrieves relevant medical knowledge and includes it in the analysis prompt
    def self.analyze_with_rag(lab_data, medical_history = nil)
      raise ReportAnalyzerError, "lab_data cannot be nil" if lab_data.blank?

      # Retrieve relevant medical knowledge based on lab data
      query = build_query_from_labs(lab_data)
      relevant_articles = RagRetriever.retrieve_relevant_knowledge(query, limit: 5)
      context = RagRetriever.build_context(relevant_articles)

      client = ClaudeClientFactory.client

      analysis_prompt = <<~PROMPT
        You are a medical analysis assistant. Analyze the following lab findings and provide insights.

        #{context}

        Lab Findings:
        #{lab_data.to_json}

        #{medical_history ? "Patient History: #{medical_history}" : ""}

        Provide:
        1. Key findings summary (2-3 sentences)
        2. Potential concerns (if any)
        3. Lifestyle recommendations
        4. When to see a doctor

        Be evidence-based, cite the knowledge base sources, and remind that this is not medical advice.
      PROMPT

      response = client.messages.create(
        model: "claude-opus-5",
        max_tokens: 1500,
        messages: [
          {
            role: "user",
            content: analysis_prompt
          }
        ]
      )

      extract_text_from_response(response)
    rescue StandardError => e
      handle_error(e, "RAG analysis")
    end

    private

    # Build search query from lab findings
    def self.build_query_from_labs(lab_data)
      keys = Array(lab_data).first.keys rescue []
      keys.join(" ").truncate(200)
    end

    def self.extract_text_from_response(response)
      text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
      text_block&.text || response.content.last.text
    end

    def self.parse_json_response(response)
      text_block = response.content.find { |block| block.is_a?(Anthropic::Models::TextBlock) }
      response_text = text_block&.text || response.content.last.text

      json_response = JSON.parse(response_text)
      json_response["findings"]
    rescue JSON::ParserError => e
      Rails.logger.error("JSON parsing error in Claude response: #{e.message}")
      raise ReportAnalyzerError, "Failed to parse Claude's JSON response: #{e.message}"
    end
  end
end
