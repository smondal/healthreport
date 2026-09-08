require 'net/http'
require 'json'

class GooglePlacesService
  BASE_URL = 'https://maps.googleapis.com/maps/api/place'
  API_KEY = ENV['GOOGLE_PLACES_API_KEY']

  # Search for doctors in a location
  def self.search_doctors(location, radius_km = 20, specialty = 'doctor')
    return { error: 'Google API key not configured' } unless API_KEY.present?

    # Get coordinates from location name
    coords = geocode_location(location)
    return { error: 'Location not found' } unless coords

    # Search nearby doctors
    search_nearby(coords[:lat], coords[:lng], radius_km, specialty)
  rescue StandardError => e
    Rails.logger.error("Google Places search error: #{e.message}")
    { error: e.message }
  end

  # Search nearby doctors by coordinates
  def self.search_nearby_doctors(lat, lng, radius_km = 20, specialty = 'doctor')
    return { error: 'Google API key not configured' } unless API_KEY.present?

    search_nearby(lat, lng, radius_km, specialty)
  rescue StandardError => e
    Rails.logger.error("Google Places nearby search error: #{e.message}")
    { error: e.message }
  end

  private

  def self.geocode_location(location)
    url = URI("#{BASE_URL}/textsearch/json?query=#{URI.encode_www_form_component(location)}&key=#{API_KEY}")
    response = make_request(url)

    return nil unless response['results']&.any?

    result = response['results'].first
    {
      lat: result['geometry']['location']['lat'],
      lng: result['geometry']['location']['lng']
    }
  end

  def self.search_nearby(lat, lng, radius_km, specialty)
    # Search for doctors/hospitals
    radius_meters = radius_km * 1000

    url = URI("#{BASE_URL}/nearbysearch/json?" \
      "location=#{lat},#{lng}&" \
      "radius=#{radius_meters}&" \
      "type=doctor&" \
      "keyword=#{URI.encode_www_form_component(specialty)}&" \
      "key=#{API_KEY}")

    response = make_request(url)

    doctors = response['results']&.map { |place| format_doctor(place) } || []

    {
      doctors: doctors,
      total: doctors.length,
      next_page_token: response['next_page_token']
    }
  end

  def self.format_doctor(place)
    {
      id: place['place_id'],
      name: place['name'],
      specialty: parse_specialty(place['types']),
      clinic: place['name'],
      city: extract_city(place['vicinity']),
      state: extract_state(place['vicinity']),
      latitude: place['geometry']['location']['lat'],
      longitude: place['geometry']['location']['lng'],
      rating: place['rating']&.round(1),
      verified: true,
      maps_url: "https://maps.google.com/maps?q=#{place['geometry']['location']['lat']},#{place['geometry']['location']['lng']}",
      address: place['vicinity'],
      google_place_id: place['place_id'],
      photo_url: extract_photo_url(place['photos'])
    }
  end

  def self.parse_specialty(types)
    # Map Google place types to our specialties
    type_to_specialty = {
      'doctor' => 'General Practitioner',
      'health' => 'General Practitioner',
      'hospital' => 'Hospital',
      'physiotherapist' => 'Physiotherapist'
    }

    types&.each do |type|
      specialty = type_to_specialty[type.downcase]
      return specialty if specialty
    end

    'General Practitioner'
  end

  def self.extract_city(vicinity)
    # Extract city from vicinity string
    # Usually formatted as "Street, City, State, Country" or similar
    parts = vicinity&.split(',')&.map(&:strip) || []
    parts[-2] || parts[-1] || ''
  end

  def self.extract_state(vicinity)
    # Extract state from vicinity string
    parts = vicinity&.split(',')&.map(&:strip) || []
    parts[-1] || ''
  end

  def self.extract_photo_url(photos)
    return nil unless photos&.any?

    photo = photos.first
    "https://maps.googleapis.com/maps/api/place/photo?" \
      "maxwidth=400&" \
      "photoreference=#{photo['photo_reference']}&" \
      "key=#{API_KEY}"
  end

  def self.make_request(url)
    http = Net::HTTP.new(url.host, url.port)
    http.use_ssl = true

    request = Net::HTTP::Get.new(url)
    response = http.request(request)

    JSON.parse(response.body)
  end
end
