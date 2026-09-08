class Specialty < ApplicationRecord
  has_many :doctors, dependent: :nullify

  validates :name, presence: true, uniqueness: true

  # Order by priority list
  scope :order_by_name, ->(names) {
    order_clause = names.map.with_index { |name, idx| "(name = '#{name}' THEN #{idx})" }.join(",")
    order("CASE WHEN #{order_clause} ELSE #{names.length} END")
  }

  # Common specialties for India
  def self.seed_specialties
    specialties = [
      { name: 'Cardiologist', icon: '❤️', description: 'Heart and cardiovascular health' },
      { name: 'Endocrinologist', icon: '🧬', description: 'Diabetes and hormone disorders' },
      { name: 'General Physician', icon: '👨‍⚕️', description: 'General medical practice' },
      { name: 'Nephrologist', icon: '🫘', description: 'Kidney and urinary system' },
      { name: 'Hematologist', icon: '🩸', description: 'Blood disorders and anemia' },
      { name: 'Hepatologist', icon: '🔬', description: 'Liver health' },
      { name: 'Nutritionist', icon: '🥗', description: 'Diet and nutrition counseling' },
      { name: 'Gastroenterologist', icon: '🔬', description: 'Digestive system' },
      { name: 'Pulmonologist', icon: '🫁', description: 'Lungs and respiratory health' },
      { name: 'Neurologist', icon: '🧠', description: 'Brain and nervous system' },
      { name: 'Oncologist', icon: '🏥', description: 'Cancer treatment' },
      { name: 'Rheumatologist', icon: '💪', description: 'Joint and autoimmune diseases' },
      { name: 'Dermatologist', icon: '🧴', description: 'Skin health' },
      { name: 'Orthopaedic', icon: '🦴', description: 'Bones and joints' },
      { name: 'Urologist', icon: '🚽', description: 'Urinary system' }
    ]

    specialties.each do |spec|
      Specialty.find_or_create_by(name: spec[:name]) do |s|
        s.description = spec[:description]
        s.icon = spec[:icon]
      end
    end
  end
end
