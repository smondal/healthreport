module Api
  module V1
    class LanguagePreferencesController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/language-preference
      def show
        render json: {
          language_preference: current_user.language_preference,
          supported_languages: ['english', 'hindi', 'bengali']
        }
      end

      # PATCH /api/v1/language-preference
      def update
        if current_user.update(language_preference: params[:language_preference])
          render json: {
            language_preference: current_user.language_preference,
            message: 'Language preference updated'
          }
        else
          render json: { errors: current_user.errors.full_messages }, status: 422
        end
      end
    end
  end
end
