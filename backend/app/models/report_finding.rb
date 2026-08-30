class ReportFinding < ApplicationRecord
  belongs_to :medical_report, foreign_key: :report_id

  enum :status, { normal: 0, abnormal: 1, critical: 2 }

  validates :report_id, presence: true
  validates :test_name, presence: true
  validates :test_value, presence: true
  validates :unit, presence: true

  class << self
    def create_batch(report_id, findings)
      findings.map do |finding_hash|
        create(
          report_id: report_id,
          test_name: finding_hash['test_name'] || finding_hash[:test_name],
          test_value: finding_hash['test_value'] || finding_hash[:test_value],
          unit: finding_hash['unit'] || finding_hash[:unit],
          reference_min: finding_hash['reference_min'] || finding_hash[:reference_min],
          reference_max: finding_hash['reference_max'] || finding_hash[:reference_max],
          status: finding_hash['status'] || finding_hash[:status] || :normal,
          source_text: finding_hash['source_text'] || finding_hash[:source_text]
        )
      end
    end
  end
end
