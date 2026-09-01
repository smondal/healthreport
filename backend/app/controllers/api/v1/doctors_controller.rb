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
      def search
        lat = params[:lat].to_f
        lng = params[:lng].to_f
        radius = params[:radius] || 10
        specialty_id = params[:specialty_id]

        doctors = Doctor.nearby(lat, lng, radius).verified
        doctors = doctors.by_specialty(specialty_id) if specialty_id.present?

        render json: doctors.limit(20).map { |d| doctor_json(d) }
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
