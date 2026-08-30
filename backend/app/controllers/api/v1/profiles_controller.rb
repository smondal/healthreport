module Api
  module V1
    class ProfilesController < ApplicationController
      def show
        authorize current_user
        render json: {
          user: UserSerializer.new(current_user),
          health_profile: HealthProfileSerializer.new(current_user.health_profile)
        }, status: :ok
      end

      def update
        authorize current_user
        if current_user.update(user_params) && current_user.health_profile.update(health_profile_params)
          render json: {
            user: UserSerializer.new(current_user),
            health_profile: HealthProfileSerializer.new(current_user.health_profile)
          }, status: :ok
        else
          render json: { errors: current_user.errors.full_messages }, status: :unprocessable_entity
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

      def export_user_data
        {
          user: UserSerializer.new(current_user),
          health_profile: HealthProfileSerializer.new(current_user.health_profile)
        }
      end
    end
  end
end
