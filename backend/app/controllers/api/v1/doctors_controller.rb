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

      # GET /api/v1/doctors/search?lat=19.0760&lng=72.8777&radius=10
      # Returns local database doctors (if available) or Google Places results as fallback
      def search
        lat = params[:lat].to_f
        lng = params[:lng].to_f
        radius = params[:radius] || 10
        specialty_id = params[:specialty_id]
        use_google = params[:use_google] == 'true'

        # Try local database first
        doctors = Doctor.nearby(lat, lng, radius).verified
        doctors = doctors.by_specialty(specialty_id) if specialty_id.present?

        local_results = doctors.limit(20).map { |d| doctor_json(d) }

        # If no local results or user explicitly requests Google, fetch from Google Places
        if local_results.empty? || use_google
          google_results = GooglePlacesService.search_nearby_doctors(lat, lng, radius)
          if google_results[:error].nil?
            combined_results = local_results + google_results[:doctors]
            render json: combined_results.uniq { |d| d[:id] }.limit(20)
            return
          end
        end

        render json: local_results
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

      private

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
