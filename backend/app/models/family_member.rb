class FamilyMember < ApplicationRecord
  belongs_to :user
  has_many :medical_reports, dependent: :nullify
  has_many :report_findings, through: :medical_reports

  enum :relationship, {
    self: 0,
    spouse: 1,
    child: 2,
    parent: 3,
    sibling: 4,
    other: 5
  }

  validates :user_id, presence: true
  validates :name, presence: true, length: { minimum: 1, maximum: 100 }
  validates :relationship, presence: true
  validate :unique_name_per_user

  scope :ordered, -> { order(:is_primary => :desc, :created_at => :asc) }

  def display_name
    "#{name} (#{relationship.titleize})"
  end

  def age
    return nil unless date_of_birth
    today = Date.current
    today.year - date_of_birth.year - (today.month > date_of_birth.month || (today.month == date_of_birth.month && today.day >= date_of_birth.day) ? 0 : 1)
  end

  private

  def unique_name_per_user
    return if user_id.nil? || name.nil?

    existing = FamilyMember.where(user_id: user_id, name: name)
    existing = existing.where.not(id: id) if persisted?

    errors.add(:name, "already exists for this user") if existing.exists?
  end
end
