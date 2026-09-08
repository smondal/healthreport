require_relative 'report_analyzer/base_report_analyzer'
require_relative 'report_analyzer/claude_report_analyzer'
require_relative 'report_analyzer/gemini_report_analyzer'

# Medical Report Analyzer - Extracts text and lab results from medical documents
# Supports multiple AI providers (Claude, Gemini)
module ReportAnalyzer
  def self.extract_text(file_content, mime_type)
    provider.extract_text(file_content, mime_type)
  end

  def self.extract_labs(extracted_text)
    provider.extract_labs(extracted_text)
  end

  private

  def self.provider
    ai_provider = (ENV['AI_PROVIDER'] || 'claude').downcase

    case ai_provider
    when 'gemini'
      ReportAnalyzer::Gemini
    when 'claude'
      ReportAnalyzer::Claude
    else
      raise ReportAnalyzerError, "Unknown AI provider: #{ai_provider}"
    end
  end
end
