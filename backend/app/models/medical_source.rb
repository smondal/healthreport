class MedicalSource < ApplicationRecord
  has_many :medical_knowledge, dependent: :destroy

  validates :name, presence: true, uniqueness: true

  TRUSTED_SOURCES = [
    { name: "WHO", url: "https://www.who.int/", trustworthy: true },
    { name: "Indian Government Health Ministry", url: "https://main.mohfw.gov.in/", trustworthy: true },
    { name: "NIH/PubMed Central", url: "https://www.ncbi.nlm.nih.gov/pmc/", trustworthy: true },
    { name: "Mayo Clinic", url: "https://www.mayoclinic.org/", trustworthy: true },
    { name: "Cleveland Clinic", url: "https://health.clevelandclinic.org/", trustworthy: true }
  ].freeze
end
