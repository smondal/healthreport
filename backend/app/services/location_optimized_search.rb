class LocationOptimizedSearch
  def initialize(latitude, longitude, specialty_id = nil)
    @lat = latitude.to_f
    @lng = longitude.to_f
    @specialty_id = specialty_id
  end

  def search
    # Multi-tier search strategy
    results = tier1_search  # 2km, available today
    return results if results.any?

    results = tier2_search  # 5km, available this week
    return results if results.any?

    results = tier3_search  # 15km, all availability
    return results if results.any?

    tier4_search  # 30km, sorted by rating
  end

  private

  def tier1_search
    # Within 2km, available today
    doctors = within_radius(2)
                .available_today
                .order('rating DESC NULLS LAST, distance ASC')

    Rails.logger.info("Tier 1 search (2km, today): #{doctors.count} doctors found")
    doctors
  end

  def tier2_search
    # Within 5km, available this week
    doctors = within_radius(5)
                .available_this_week
                .order('rating DESC NULLS LAST, distance ASC')

    Rails.logger.info("Tier 2 search (5km, this week): #{doctors.count} doctors found")
    doctors
  end

  def tier3_search
    # Within 15km, all availability
    doctors = within_radius(15)
                .order('rating DESC NULLS LAST, distance ASC')

    Rails.logger.info("Tier 3 search (15km, all): #{doctors.count} doctors found")
    doctors
  end

  def tier4_search
    # Within 30km, all availability, sorted by rating
    doctors = within_radius(30)
                .order('rating DESC NULLS LAST, distance ASC')

    Rails.logger.info("Tier 4 search (30km, all): #{doctors.count} doctors found")
    doctors
  end

  def within_radius(radius_km)
    # Using Haversine formula for distance calculation
    # SELECT doctors.*,
    #   (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
    #   cos(radians(longitude) - radians(?)) +
    #   sin(radians(?)) * sin(radians(latitude)))) AS distance
    # FROM doctors
    # WHERE (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
    #   cos(radians(longitude) - radians(?)) +
    #   sin(radians(?)) * sin(radians(latitude)))) < ?

    query = Doctor.where(
      "
      (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
      cos(radians(longitude) - radians(?)) +
      sin(radians(?)) * sin(radians(latitude)))) < ?
      ",
      @lat, @lng, @lat, radius_km
    ).select(
      "doctors.*,
      (6371 * acos(cos(radians(#{@lat})) * cos(radians(latitude)) *
      cos(radians(longitude) - radians(#{@lng})) +
      sin(radians(#{@lat})) * sin(radians(latitude)))) AS distance"
    ).verified

    query = query.by_specialty(@specialty_id) if @specialty_id.present?
    query
  end
end
