class ReportSharing < ApplicationRecord
  belongs_to :medical_report
  belongs_to :user
  belongs_to :doctor, optional: true

  validates :share_token, presence: true, uniqueness: true
  validates :share_type, presence: true, inclusion: { in: %w(link email doctor) }
  validates :medical_report_id, :user_id, presence: true

  before_validation :generate_share_token, if: :new_record?

  scope :active, -> { where(access_granted: true) }
  scope :link_shares, -> { where(share_type: 'link') }
  scope :doctor_shares, -> { where(share_type: 'doctor') }
  scope :by_user, ->(user_id) { where(user_id: user_id) }
  scope :by_doctor, ->(doctor_id) { where(doctor_id: doctor_id) }

  def generate_share_token
    self.share_token = SecureRandom.urlsafe_base64(32)
  end

  def share_link
    frontend_url = ENV['FRONTEND_URL'] || 'http://localhost:3000'
    "#{frontend_url}/shared-reports/#{share_token}"
  end

  def record_view
    update(
      view_count: view_count + 1,
      last_viewed_at: Time.current
    )
  end

  def revoke_access
    update(access_granted: false)
  end

  def grant_access
    update(access_granted: true)
  end
end
