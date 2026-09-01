module Api
  module V1
    class SpecialtiesController < ApplicationController
      before_action :authenticate_request!, only: [:for_report]

      # GET /api/v1/specialties
      def index
        specialties = Specialty.all.order(:name)
        render json: specialties.map { |s| specialty_json(s) }
      end

      # GET /api/v1/specialties/for_report/:report_id
      # Smart recommendations based on medical findings
      def for_report
        report = MedicalReport.find(params[:report_id])
        authorize_user_owns_report!(report)

        analysis = report.report_analysis
        recommended_specialties = recommend_specialties(analysis)

        render json: {
          recommended: recommended_specialties.map { |s| specialty_json(s) },
          all_specialties: Specialty.all.order(:name).map { |s| specialty_json(s) }
        }
      end

      private

      def specialty_json(specialty)
        {
          id: specialty.id,
          name: specialty.name,
          description: specialty.description,
          icon: specialty.icon,
          doctor_count: specialty.doctors.count
        }
      end

      def recommend_specialties(analysis)
        return Specialty.none if analysis.blank?

        recommendations = []

        if analysis.analysis_text&.include?('diabetes') || analysis.possible_conditions&.any? { |c| c.include?('Diabetes') }
          recommendations << 'Endocrinologist'
        end

        if analysis.analysis_text&.include?('heart') || analysis.analysis_text&.include?('cholesterol')
          recommendations << 'Cardiologist'
        end

        if analysis.analysis_text&.include?('kidney') || analysis.analysis_text&.include?('creatinine')
          recommendations << 'Nephrologist'
        end

        if analysis.analysis_text&.include?('thyroid')
          recommendations << 'Endocrinologist'
        end

        Specialty.where(name: recommendations.uniq).limit(3)
      end

      def authorize_user_owns_report!(report)
        return if report.user_id == current_user.id
        render json: { error: 'Unauthorized' }, status: 403
      end
    end
  end
end
