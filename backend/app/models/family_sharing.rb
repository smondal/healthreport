class FamilySharing < ApplicationRecord
  belongs_to :shared_by, class_name: 'User', foreign_key: 'shared_by_user_id'
  belongs_to :shared_with, class_name: 'User', foreign_key: 'shared_with_user_id'
  belongs_to :family_member

  enum :access_level, { view_only: 0, view_and_comment: 1, full_access: 2 }
  enum :status, { pending: 0, accepted: 1, rejected: 2, revoked: 3 }

  validates :shared_by_user_id, :shared_with_user_id, :family_member_id, presence: true
  validates :access_level, presence: true
  validate :cannot_share_with_self
  validate :family_member_belongs_to_shared_by_user

  scope :active, -> { where(status: :accepted) }
  scope :pending, -> { where(status: :pending) }

  def can_view?
    accepted? && (view_only? || view_and_comment? || full_access?)
  end

  def can_comment?
    accepted? && (view_and_comment? || full_access?)
  end

  def can_edit?
    accepted? && full_access?
  end

  private

  def cannot_share_with_self
    errors.add(:shared_with_user_id, "cannot share with yourself") if shared_by_user_id == shared_with_user_id
  end

  def family_member_belongs_to_shared_by_user
    return if family_member_id.nil? || shared_by_user_id.nil?
    unless FamilyMember.exists?(id: family_member_id, user_id: shared_by_user_id)
      errors.add(:family_member_id, "does not belong to the sharing user")
    end
  end
end
