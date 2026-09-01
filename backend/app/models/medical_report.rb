class MedicalReport < ApplicationRecord
  belongs_to :user
  belongs_to :family_member, optional: true
  has_many :report_findings, dependent: :destroy, foreign_key: :report_id
  has_one :report_analysis, dependent: :destroy, foreign_key: :report_id
  has_many :report_processing_jobs, dependent: :destroy, foreign_key: :report_id

  enum :processing_status, { pending: 0, processing: 1, completed: 2, failed: 3 }
  enum :report_type, { general: 0, lab: 1, imaging: 2 }

  validates :filename, presence: true
  validates :file_key, presence: true
  validates :file_size, presence: true, numericality: { only_integer: true, greater_than: 0 }
  validates :mime_type, presence: true
end
