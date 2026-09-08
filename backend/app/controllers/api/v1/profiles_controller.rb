module Api
  module V1
    class ProfilesController < ApplicationController
      def show
        authorize current_user
        # Create health_profile if it doesn't exist
        current_user.create_health_profile if current_user.health_profile.nil?

        render json: {
          user: UserSerializer.new(current_user),
          health_profile: HealthProfileSerializer.new(current_user.health_profile)
        }, status: :ok
      end

      def update
        authorize current_user
        begin
          puts "DEBUG: Starting profile update for user: #{current_user.id}"
          puts "DEBUG: Params: #{params.inspect}"

          # Update user fields
          puts "DEBUG: User params: #{user_params.inspect}"
          if !current_user.update(user_params)
            puts "DEBUG: User update failed: #{current_user.errors.full_messages.inspect}"
            return render json: { errors: current_user.errors.full_messages }, status: :unprocessable_entity
          end
          puts "DEBUG: User updated successfully"

          # Create or update health_profile
          puts "DEBUG: Current health_profile: #{current_user.health_profile.inspect}"
          health_profile = current_user.health_profile || current_user.build_health_profile
          puts "DEBUG: Health profile params: #{health_profile_params.inspect}"
          puts "DEBUG: About to update health_profile"

          if !health_profile.update(health_profile_params)
            puts "DEBUG: Health profile update failed: #{health_profile.errors.full_messages.inspect}"
            return render json: { errors: health_profile.errors.full_messages }, status: :unprocessable_entity
          end
          puts "DEBUG: Health profile updated successfully"

          render json: {
            user: UserSerializer.new(current_user),
            health_profile: HealthProfileSerializer.new(current_user.health_profile)
          }, status: :ok
        rescue => e
          puts "DEBUG: Exception caught: #{e.class} - #{e.message}"
          puts "DEBUG: Backtrace: #{e.backtrace.first(5).inspect}"
          Rails.logger.error("Profile update error: #{e.class} - #{e.message}")
          Rails.logger.error(e.backtrace.join("\n"))
          render json: {
            error: 'Internal server error',
            details: e.message,
            type: e.class.name,
            backtrace: e.backtrace.first(3)
          }, status: :internal_server_error
        end
      end

      def destroy
        authorize current_user
        current_user.update(deleted_at: Time.current)
        render json: { message: 'Account scheduled for deletion (7-day grace period)' }, status: :ok
      end

      def data_export
        authorize current_user
        render json: { data: export_user_data }, status: :ok
      end

      def revoke_consent
        authorize current_user
        current_user.update(consent_params)
        render json: { message: 'Consent revoked' }, status: :ok
      end

      def update_preferences
        authorize current_user
        if current_user.update(preferences_params)
          render json: {
            user: UserSerializer.new(current_user),
            message: 'Preferences updated successfully'
          }, status: :ok
        else
          render json: { error: current_user.errors.full_messages.join(', ') }, status: :unprocessable_entity
        end
      end

      private

      def user_params
        params.require(:user).permit(:name, :email)
      end

      def health_profile_params
        params.require(:health_profile).permit(
          :date_of_birth, :gender, :height_cm, :weight_kg,
          :dietary_preference, :allergies, :medications,
          :existing_conditions, :preferred_language,
          preferred_location: {}
        )
      end

      def consent_params
        params.require(:consent).permit(:ai_analysis_consent)
      end

      def preferences_params
        params.require(:preferences).permit(
          :notifications_enabled,
          :weekly_digest,
          :report_updates,
          :ai_analysis_consent,
          :data_storage_consent
        )
      end

      def export_user_data
        {
          user: UserSerializer.new(current_user),
          health_profile: HealthProfileSerializer.new(current_user.health_profile)
        }
      end
    end
  end
end
