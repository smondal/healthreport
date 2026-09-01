class MedicalSource < ApplicationRecord
  has_many :medical_knowledge_articles, foreign_key: 'source_id', dependent: :nullify

  validates :name, presence: true, uniqueness: true
  validates :trustworthy, inclusion: { in: [true, false] }
end
