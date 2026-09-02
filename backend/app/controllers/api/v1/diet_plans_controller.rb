module Api
  module V1
    class DietPlansController < ApplicationController
      before_action :authenticate_request!
      before_action :set_diet_plan, only: [:show, :update, :destroy]

      # GET /api/v1/diet-plans
      def index
        diet_plans = current_user.diet_plans.order(created_at: :desc)
        render json: diet_plans.map { |dp| diet_plan_json(dp) }
      end

      # GET /api/v1/family-members/:family_member_id/diet-plan
      def by_family_member
        family_member = current_user.family_members.find(params[:family_member_id])

        # Get latest diet plan for this family member
        diet_plan = DietPlan
          .joins(report: :family_member)
          .where(user_id: current_user.id, family_members: { id: family_member.id })
          .order(created_at: :desc)
          .first

        if diet_plan
          render json: diet_plan_detailed_json(diet_plan, 'english')
        else
          render json: {
            error: 'No diet plan found',
            message: 'Upload a medical report for this family member to generate a diet plan'
          }, status: 404
        end
      end

      # GET /api/v1/diet-plans/:id
      def show
        authorize_diet_plan!(@diet_plan)
        render json: diet_plan_detailed_json(@diet_plan, 'english')
      end

      # GET /api/v1/reports/:report_id/diet-plan
      def by_report
        report = MedicalReport.find(params[:report_id])
        authorize_report!(report)

        diet_plan = current_user.diet_plans.find_by(report_id: report.id)

        if diet_plan
          render json: diet_plan_detailed_json(diet_plan, 'english')
        else
          render json: { error: 'Diet plan not found' }, status: 404
        end
      end

      # PATCH /api/v1/diet-plans/:id
      def update
        authorize_diet_plan!(@diet_plan)

        if @diet_plan.update(diet_plan_params)
          render json: diet_plan_detailed_json(@diet_plan)
        else
          render json: { errors: @diet_plan.errors.full_messages }, status: 422
        end
      end

      # DELETE /api/v1/diet-plans/:id
      def destroy
        authorize_diet_plan!(@diet_plan)
        @diet_plan.destroy
        render json: { message: 'Diet plan deleted' }
      end

      private

      def set_diet_plan
        @diet_plan = DietPlan.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Diet plan not found' }, status: 404
      end

      def authorize_diet_plan!
        render json: { error: 'Unauthorized' }, status: 403 unless @diet_plan.user_id == current_user.id
      end

      def authorize_report!(report)
        render json: { error: 'Unauthorized' }, status: 403 unless report.user_id == current_user.id
      end

      def diet_plan_params
        params.require(:diet_plan).permit(:title, :description, :difficulty_level, :health_tips)
      end

      def diet_plan_json(dp)
        {
          id: dp.id,
          title: dp.title,
          diet_type: dp.diet_type,
          difficulty_level: dp.difficulty_level,
          daily_calories: dp.daily_calories,
          report_id: dp.report_id,
          created_at: dp.created_at
        }
      end

      def diet_plan_detailed_json(dp, language = 'english')
        foods_to_eat = JSON.parse(dp.foods_to_eat || '[]')
        foods_to_avoid = JSON.parse(dp.foods_to_avoid || '[]')
        sample_meals = JSON.parse(dp.sample_meals || '[]')

        # Translate if needed
        if language != 'english'
          foods_to_eat = foods_to_eat.map do |food|
            {
              'name' => TranslationService.translate(food['name'], language),
              'reason' => TranslationService.translate(food['reason'], language),
              'servings_per_week' => food['servings_per_week']
            }
          end

          foods_to_avoid = foods_to_avoid.map do |food|
            {
              'name' => TranslationService.translate(food['name'], language),
              'reason' => TranslationService.translate(food['reason'], language)
            }
          end

          sample_meals = sample_meals.map do |meal|
            {
              'meal_type' => TranslationService.translate(meal['meal_type'], language),
              'description' => TranslationService.translate(meal['description'], language),
              'calories' => meal['calories'],
              'macros' => meal['macros']
            }
          end
        end

        {
          id: dp.id,
          title: TranslationService.translate(dp.title, language),
          description: TranslationService.translate(dp.description, language),
          diet_type: dp.diet_type,
          difficulty_level: dp.difficulty_level,
          daily_calories: dp.daily_calories,
          macro_breakdown: JSON.parse(dp.macro_breakdown || '{}'),
          foods_to_eat: foods_to_eat,
          foods_to_avoid: foods_to_avoid,
          sample_meals: sample_meals,
          health_tips: TranslationService.translate(dp.health_tips, language),
          created_at: dp.created_at,
          updated_at: dp.updated_at,
          language: language
        }
      end
    end
  end
end
