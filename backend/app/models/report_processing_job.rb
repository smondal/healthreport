class ReportProcessingJob < ApplicationRecord
  belongs_to :medical_report, foreign_key: :report_id

  enum :status, { pending: 0, processing: 1, completed: 2, failed: 3 }

  validates :report_id, presence: true
end
