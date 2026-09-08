module Api
  module V1
    class DoctorsController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/doctors?city=Mumbai&specialty=Endocrinologist&page=1
      def index
        city = params[:city]
        specialty_name = params[:specialty]
        page = params[:page] || 1
        per_page = 10

        query = Doctor.verified

        if city.present?
          query = query.by_city(city)
        end

        if specialty_name.present?
          specialty = Specialty.find_by(name: specialty_name)
          query = query.by_specialty(specialty.id) if specialty
        end

        total = query.count
        doctors = query.order('rating DESC NULLS LAST').limit(per_page).offset((page.to_i - 1) * per_page)

        render json: {
          doctors: doctors.map { |d| doctor_json(d) },
          total: total,
          page: page.to_i,
          pages: (total.to_f / per_page).ceil
        }
      end

      # GET /api/v1/doctors/:id
      def show
        doctor = Doctor.find(params[:id])
        render json: doctor_detailed_json(doctor)
      end

      # GET /api/v1/doctors/search?lat=19.0760&lng=72.8777&specialty_id=1
      # Smart multi-tier location-based search
      # Tier 1: 2km, available today
      # Tier 2: 5km, available this week
      # Tier 3: 15km, any availability
      # Tier 4: 30km, sorted by rating
      def search
        lat = params[:lat].to_f
        lng = params[:lng].to_f
        specialty_id = params[:specialty_id]
        use_google = params[:use_google] == 'true'

        # Use optimized search with multi-tier strategy
        search_service = LocationOptimizedSearch.new(lat, lng, specialty_id)
        local_doctors = search_service.search.limit(20)
        local_results = local_doctors.map { |d| doctor_json(d) }

        # If no local results or user explicitly requests Google, fetch from Google Places
        if local_results.empty? || use_google
          specialty_name = Specialty.find(specialty_id)&.name if specialty_id.present?
          google_results = GooglePlacesService.search_nearby_doctors(lat, lng, 20, specialty_name)
          if google_results[:error].nil?
            combined_results = local_results + google_results[:doctors]
            render json: combined_results.uniq { |d| d[:id] }.limit(20)
            return
          end
        end

        render json: {
          doctors: local_results,
          search_type: 'optimized',
          tiers_searched: calculate_tiers_searched(local_doctors)
        }
      rescue => e
        Rails.logger.error("Search error: #{e.message}")
        render json: { error: 'Search failed', message: e.message }, status: 422
      end

      # GET /api/v1/doctors/openstreetmap-search?location=Mumbai&specialty=Cardiologist
      # Free search using OpenStreetMap Nominatim
      def openstreetmap_search
        location = params[:location]
        radius = params[:radius] || 20
        specialty = params[:specialty] || 'doctor'

        return render json: { error: 'Location is required' }, status: 422 unless location.present?

        results = OpenstreetmapService.search_doctors(location, radius, specialty)

        if results[:error]
          render json: results, status: 422
        else
          render json: results
        end
      end

      # GET /api/v1/doctors/google-search?location=Mumbai&specialty=Cardiologist
      # Real-time search from Google Places (optional, requires API key)
      def google_search
        location = params[:location]
        radius = params[:radius] || 20
        specialty = params[:specialty] || 'doctor'

        return render json: { error: 'Location is required' }, status: 422 unless location.present?

        results = GooglePlacesService.search_doctors(location, radius, specialty)

        if results[:error]
          render json: results, status: 422
        else
          render json: results
        end
      end

      # GET /api/v1/doctors/:id/booking-options
      # Get available booking methods for a doctor
      def booking_options
        doctor = Doctor.find(params[:id])
        appointment_datetime = params[:datetime] ? DateTime.parse(params[:datetime]) : DateTime.now + 1.day

        service = DoctorBookingService.new(doctor, appointment_datetime, params[:notes])

        render json: {
          doctor_id: doctor.id,
          doctor_name: doctor.name,
          appointment_datetime: appointment_datetime,
          available_methods: service.available_methods,
          recommended_method: service.recommended_method
        }
      rescue ArgumentError => e
        render json: { error: 'Invalid datetime format' }, status: 422
      end

      # POST /api/v1/doctors/:id/book
      # Get booking confirmation for selected method
      def book
        doctor = Doctor.find(params[:id])
        appointment_datetime = DateTime.parse(params[:datetime])
        method = params[:method]
        notes = params[:notes]

        service = DoctorBookingService.new(doctor, appointment_datetime, notes)
        confirmation = service.generate_booking_confirmation(method)

        if confirmation[:error]
          render json: confirmation, status: 422
        else
          render json: confirmation
        end
      rescue ArgumentError => e
        render json: { error: 'Invalid datetime format' }, status: 422
      rescue StandardError => e
        Rails.logger.error("Booking error: #{e.message}")
        render json: { error: 'Booking failed' }, status: 422
      end

      private

      def calculate_tiers_searched(doctors)
        return 'tier_4' if doctors.present?
        'tier_1'  # Default
      end

      def doctor_json(doctor)
        {
          id: doctor.id,
          name: doctor.name,
          specialty: {
            id: doctor.specialty.id,
            name: doctor.specialty.name,
            icon: doctor.specialty.icon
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

      def doctor_detailed_json(doctor)
        doctor_json(doctor).merge(
          address: doctor.address,
          pin_code: doctor.pin_code,
          phone: doctor.phone_number,
          latitude: doctor.latitude,
          longitude: doctor.longitude
        )
      end
    end
  end
end
