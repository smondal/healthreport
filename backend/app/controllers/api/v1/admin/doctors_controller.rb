module Api
  module V1
    module Admin
      class DoctorsController < ApplicationController
        before_action :authenticate_request!
        before_action :authorize_admin!
        before_action :set_doctor, only: [:update, :destroy]

        # POST /api/v1/admin/doctors
        # Create a new doctor
        def create
          doctor = Doctor.new(doctor_params)

          if doctor.save
            render json: { success: true, doctor: doctor_json(doctor) }, status: 201
          else
            render json: { errors: doctor.errors }, status: 422
          end
        end

        # PATCH /api/v1/admin/doctors/:id
        # Update doctor booking details
        def update
          if @doctor.update(doctor_params)
            render json: { success: true, doctor: doctor_json(@doctor) }
          else
            render json: { errors: @doctor.errors }, status: 422
          end
        end

        # DELETE /api/v1/admin/doctors/:id
        def destroy
          @doctor.destroy
          render json: { success: true, message: 'Doctor deleted' }
        end

        # POST /api/v1/admin/doctors/bulk-import
        # Import doctors from CSV
        def bulk_import
          file = params[:file]
          return render json: { error: 'No file provided' }, status: 422 unless file

          begin
            imported_count = 0
            error_count = 0
            errors_list = []

            CSV.foreach(file.path, headers: true) do |row|
              doctor_data = {
                name: row['name'],
                clinic_name: row['clinic'],
                city: row['city'] || 'Unknown',
                state: row['state'] || 'Unknown',
                phone_number: row['phone'],
                whatsapp: row['whatsapp'],
                email: row['email'],
                booking_platform_url: row['booking_url'],
                available_from: row['available_from'],
                available_to: row['available_to'],
                verified: false
              }

              doctor = Doctor.new(doctor_data)
              if doctor.save
                imported_count += 1
              else
                error_count += 1
                errors_list << { row: row['name'], errors: doctor.errors.full_messages }
              end
            end

            render json: {
              imported: imported_count,
              errors: error_count,
              error_details: errors_list
            }
          rescue CSV::ParserError => e
            render json: { error: "CSV parse error: #{e.message}" }, status: 422
          rescue StandardError => e
            render json: { error: e.message }, status: 422
          end
        end

        private

        def set_doctor
          @doctor = Doctor.find(params[:id])
        rescue ActiveRecord::RecordNotFound
          render json: { error: 'Doctor not found' }, status: 404
        end

        def doctor_params
          params.require(:doctor).permit(
            :name, :clinic_name, :city, :state, :phone_number,
            :whatsapp, :email, :booking_platform_url,
            :available_from, :available_to, :specialty_id,
            :years_of_experience, :latitude, :longitude
          )
        end

        def authorize_admin!
          render json: { error: 'Unauthorized' }, status: 403 unless current_user.admin?
        end

        def doctor_json(doctor)
          {
            id: doctor.id,
            name: doctor.name,
            clinic: doctor.clinic_name,
            city: doctor.city,
            phone: doctor.phone_number,
            whatsapp: doctor.whatsapp,
            email: doctor.email,
            booking_url: doctor.booking_platform_url,
            available_from: doctor.available_from,
            available_to: doctor.available_to,
            verified: doctor.verified
          }
        end
      end
    end
  end
end
