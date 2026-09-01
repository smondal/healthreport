class Doctor < ApplicationRecord
  belongs_to :specialty

  validates :name, :city, :state, :specialty_id, presence: true
  validates :rating, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 5 }, allow_nil: true

  encrypt :phone_number, key: :encryption_key

  scope :by_city, ->(city) { where('LOWER(city) = ?', city.downcase) }
  scope :by_specialty, ->(specialty_id) { where(specialty_id: specialty_id) }
  scope :verified, -> { where(verified: true) }
  scope :high_rated, -> { where('rating >= ?', 4.0) }

  # Search by city and specialty
  def self.search(city:, specialty_id: nil)
    results = by_city(city).verified
    results = results.by_specialty(specialty_id) if specialty_id.present?
    results.order('rating DESC NULLS LAST')
  end

  # Distance-based search (requires coordinates)
  def self.nearby(lat, lng, radius_km = 10)
    # Simple distance calculation using Haversine formula
    earth_radius = 6371 # km

    results = where(
      "( 6371 * acos( cos( radians(?) ) * cos( radians( latitude ) ) * cos( radians( longitude ) - radians(?) ) + sin( radians(?) ) * sin( radians( latitude ) ) ) ) <= ?",
      lat, lng, lat, radius_km
    )

    results.order('rating DESC NULLS LAST')
  end

  def maps_url
    return nil if latitude.blank? || longitude.blank?
    "https://maps.google.com/maps?q=#{latitude},#{longitude}"
  end

  def phone_number
    decrypt(:phone_number)
  end

  def phone_number=(value)
    encrypt(:phone_number, value)
  end

  private

  def encryption_key
    # Use Rails master key or environment variable
    Rails.application.credentials.encryption_key || ENV['ENCRYPTION_KEY']
  end
end
