require 'net/http'
require 'json'

class OpenstreetmapService
  BASE_URL = 'https://nominatim.openstreetmap.org'
  USER_AGENT = 'HealthReport-App (contact: healthreport@example.com)'

  # Search for doctors in a location
  def self.search_doctors(location, radius_km = 20, specialty = 'doctor')
    # Get coordinates from location name
    coords = geocode_location(location)
    return { error: 'Location not found' } unless coords

    # Search nearby doctors (local database)
    search_nearby(coords[:lat], coords[:lng], radius_km, specialty)
  rescue StandardError => e
    Rails.logger.error("OpenStreetMap search error: #{e.message}")
    { error: e.message }
  end

  # Search nearby doctors by coordinates
  def self.search_nearby_doctors(lat, lng, radius_km = 20, specialty = 'doctor')
    search_nearby(lat, lng, radius_km, specialty)
  rescue StandardError => e
    Rails.logger.error("OpenStreetMap nearby search error: #{e.message}")
    { error: e.message }
  end

  # Geocode location name to coordinates
  def self.geocode_location(location)
    url = URI("#{BASE_URL}/search?format=json&q=#{URI.encode_www_form_component(location)}&limit=1")
    response = make_request(url)

    return nil unless response.is_a?(Array) && response.any?

    result = response.first
    {
      lat: result['lat'].to_f,
      lng: result['lon'].to_f,
      city: extract_city_from_address(result['address'])
    }
  end

  # Reverse geocode coordinates to location
  def self.reverse_geocode(lat, lng)
    url = URI("#{BASE_URL}/reverse?format=json&lat=#{lat}&lon=#{lng}")
    response = make_request(url)

    return nil unless response.is_a?(Hash)

    address = response['address'] || {}
    {
      city: address['city'] || address['town'] || address['village'],
      state: address['state'],
      country: address['country'],
      address: response['address_line'] || response['display_name']
    }
  end

  private

  def self.search_nearby(lat, lng, radius_km, specialty)
    # This searches local database for doctors near coordinates
    # OpenStreetMap Nominatim doesn't have doctor data, so we use it for geocoding
    # and then search our local database

    radius_meters = radius_km * 1000

    doctors = Doctor.where(
      "( 6371 * acos( cos( radians(?) ) * cos( radians( latitude ) ) *
        cos( radians( longitude ) - radians(?) ) + sin( radians(?) ) *
        sin( radians( latitude ) ) ) ) <= ?",
      lat, lng, lat, radius_km
    ).verified.order('rating DESC NULLS LAST').limit(20)

    {
      doctors: doctors.map { |d| doctor_json(d) },
      total: doctors.length,
      search_radius_km: radius_km,
      center: { lat: lat, lng: lng }
    }
  end

  def self.extract_city_from_address(address)
    return address['city'] if address['city'].present?
    return address['town'] if address['town'].present?
    return address['village'] if address['village'].present?
    return address['county'] if address['county'].present?
    'Unknown'
  end

  def self.doctor_json(doctor)
    {
      id: doctor.id,
      name: doctor.name,
      specialty: {
        id: doctor.specialty.id,
        name: doctor.specialty.name
      },
      clinic: doctor.clinic_name,
      city: doctor.city,
      state: doctor.state,
      experience_years: doctor.years_of_experience,
      rating: doctor.rating,
      verified: doctor.verified,
      maps_url: doctor.maps_url
    }
  end

  def self.make_request(url)
    http = Net::HTTP.new(url.host, url.port)
    http.use_ssl = true

    request = Net::HTTP::Get.new(url)
    request['User-Agent'] = USER_AGENT

    response = http.request(request)
    sleep(1) # Rate limiting: 1 request per second (Nominatim requirement)

    JSON.parse(response.body)
  end
end
