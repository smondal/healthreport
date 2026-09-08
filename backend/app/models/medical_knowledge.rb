class MedicalKnowledge < ApplicationRecord
  self.table_name = 'medical_knowledge'

  belongs_to :medical_source, optional: true

  validates :title, :content, :category, :source, presence: true

  enum :category, { test_explanation: 0, disease_education: 1, lifestyle: 2 }, default: :test_explanation

  CATEGORIES = {
    test_explanation: "Test Explanation",
    disease_education: "Disease Education",
    lifestyle: "Lifestyle Guidance"
  }.freeze

  SOURCES = {
    who: "WHO",
    indian_govt: "Indian Government Health Ministry",
    nih: "NIH/PubMed Open Access",
    mayo_clinic: "Mayo Clinic",
    healthline: "Healthline"
  }.freeze

  scope :by_category, ->(cat) { where(category: cat) if cat.present? }
  scope :verified, -> { where("verified_by IS NOT NULL") }
  scope :by_source, ->(src) { where(source: src) if src.present? }

  def self.search_similar(embedding, limit: 5, threshold: 0.5)
    where("1=0")
      .select("medical_knowledge.*, (embeddings <=> ?) as similarity", embedding)
      .where("(embeddings <=> ?) > ?", embedding, threshold)
      .order("similarity DESC")
      .limit(limit)
  end
end
