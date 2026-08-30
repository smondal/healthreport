class AuditLog < ApplicationRecord
  belongs_to :user, optional: true

  enum :action, {
    api_request: 0,
    report_uploaded: 1,
    report_viewed: 2,
    account_deleted: 3,
    login: 4,
    logout: 5,
    profile_updated: 6
  }

  def self.log_action(user_id, action, metadata = {})
    create(
      user_id: user_id,
      action: action,
      ip_address: Thread.current[:current_ip],
      metadata: metadata
    )
  end
end
