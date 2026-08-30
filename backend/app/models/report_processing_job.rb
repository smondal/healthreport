class ReportProcessingJob < ApplicationRecord
  # Solid Queue retry policy: 3 attempts with exponential backoff.
  MAX_RETRIES = 3
  # Processing timeout per Phase 2 global constraints.
  PROCESSING_TIMEOUT = 30.minutes

  belongs_to :medical_report, foreign_key: :report_id

  enum :status, { pending: 'pending', processing: 'processing', completed: 'completed', failed: 'failed' }

  validates :report_id, presence: true

  scope :stale, -> { processing.where('started_at < ?', PROCESSING_TIMEOUT.ago) }
  scope :exhausted, -> { failed.where('retry_count >= ?', MAX_RETRIES) }

  # Transition into the "processing" state and stamp the start time.
  def mark_processing!
    update!(status: :processing, started_at: Time.current)
  end

  # Transition into the "completed" state and stamp the completion time.
  def mark_completed!
    update!(status: :completed, completed_at: Time.current)
  end

  # Transition into the "failed" state, recording the error and bumping the
  # retry counter so callers can decide whether to retry.
  def mark_failed!(message)
    update!(
      status: :failed,
      error_message: message,
      retry_count: retry_count + 1,
      last_error_at: Time.current
    )
  end

  # Whether Solid Queue should attempt this job again.
  def retryable?
    failed? && retry_count < MAX_RETRIES
  end
end
