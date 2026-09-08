module Api
  module V1
    class TrendsController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/trends/available-tests
      def available_tests
        tests = TrendsService.get_available_tests(current_user.id)
        render json: tests
      end

      # GET /api/v1/trends/:test_name?start_date=2026-01-01&end_date=2026-08-31
      def show
        test_name = params[:test_name]
        start_date = params[:start_date] ? Date.parse(params[:start_date]) : nil
        end_date = params[:end_date] ? Date.parse(params[:end_date]) : nil

        if test_name.blank?
          render json: { error: 'test_name required' }, status: 400
          return
        end

        trends = TrendsService.get_test_trends(current_user.id, test_name, start_date, end_date)
        render json: { test_name: test_name, data: trends }
      end

      # GET /api/v1/trends/insights?test_name=HbA1c (optional)
      def insights
        test_name = params[:test_name]
        insights = HealthInsightsService.generate_insights(current_user, test_name)
        render json: insights
      end
    end
  end
end
