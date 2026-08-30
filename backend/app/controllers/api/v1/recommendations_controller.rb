module Api
  module V1
    class RecommendationsController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/users/recommendations
      def index
        recommendations = current_user.health_recommendations.order(created_at: :desc)
        render json: recommendations.map { |r| recommendation_json(r) }
      end

      # GET /api/v1/reports/:report_id/recommendations
      def by_report
        report = MedicalReport.find(params[:report_id])
        authorize_report!(report)

        # Get recommendations created after this report
        recommendations = current_user.health_recommendations
          .where('created_at >= ?', report.processed_at)
          .order(urgency: :desc, created_at: :desc)

        render json: recommendations.map { |r| recommendation_json(r) }
      end

      private

      def authorize_report!(report)
        render json: { error: 'Unauthorized' }, status: 403 unless report.user_id == current_user.id
      end

      def recommendation_json(rec)
        {
          id: rec.id,
          type: rec.recommendation_type,
          category: rec.category,
          text: rec.text,
          urgency: rec.urgency,
          created_at: rec.created_at
        }
      end
    end
  end
end
