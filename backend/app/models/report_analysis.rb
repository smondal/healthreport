class ReportAnalysis < ApplicationRecord
  belongs_to :medical_report, foreign_key: :report_id

  enum :risk_level, { low: 'low', moderate: 'moderate', high: 'high', critical: 'critical' }

  validates :report_id, presence: true
  validates :analysis_text, presence: true
end
