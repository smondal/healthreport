class MedicalKnowledge < ApplicationRecord
  self.table_name = 'medical_knowledge'

  belongs_to :source, class_name: 'MedicalSource', foreign_key: 'source_id', optional: true

  validates :title, :content, :category, presence: true
  validates :category, inclusion: { in: %w[test_explanation disease_education lifestyle diet] }

  scope :by_tags, ->(tags) { where('tags && ARRAY[?]::text[]', tags) }
  scope :by_category, ->(cat) { where(category: cat) }
  scope :trusted, -> { joins(:source).where('medical_sources.trustworthy = true') }

  def self.search_by_keyword(keyword)
    where('title ILIKE ? OR content ILIKE ?', "%#{keyword}%", "%#{keyword}%")
  end

  def self.search_by_tags(tag_list)
    where('tags @> ARRAY[?]::text[]', tag_list)
  end
end
