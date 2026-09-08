module Api
  module V1
    class DietPlansController < ApplicationController
      before_action :authenticate_request!
      before_action :set_diet_plan, only: [:show, :update, :destroy]

      # GET /api/v1/diet-plans
      def index
        diet_plans = current_user.diet_plans
        render json: diet_plans.map { |p| format_diet_plan(p) }
      end

      # GET /api/v1/diet-plans/:id
      def show
        render json: format_diet_plan(@diet_plan)
      end

      # POST /api/v1/diet-plans
      def create
        health_goal = params[:health_goal] || 'general_wellness'
        
        # Generate personalized diet plan
        plan_data = DietPlanGenerator.generate_plan(current_user, health_goal)
        
        diet_plan = current_user.diet_plans.create!(
          health_goal: plan_data[:health_goal],
          daily_calories: plan_data[:daily_calories],
          protein_target: plan_data[:protein_target],
          carb_target: plan_data[:carb_target],
          fat_target: plan_data[:fat_target],
          fiber_target: plan_data[:fiber_target],
          restrictions: plan_data[:restrictions].join(','),
          active: true
        )

        # Deactivate other plans
        current_user.diet_plans.where.not(id: diet_plan.id).update_all(active: false)

        render json: {
          diet_plan: format_diet_plan(diet_plan),
          recommendations: plan_data[:recommendations],
          meal_plan: MealPlanService.generate_weekly_plan(plan_data)
        }, status: :created
      end

      # PATCH /api/v1/diet-plans/:id
      def update
        @diet_plan.update!(diet_plan_params)
        render json: format_diet_plan(@diet_plan)
      end

      # DELETE /api/v1/diet-plans/:id
      def destroy
        @diet_plan.destroy
        render json: { message: 'Diet plan deleted' }
      end

      # GET /api/v1/diet-plans/:id/weekly-plan
      def weekly_plan
        diet_plan = current_user.diet_plans.find(params[:id])
        plan = MealPlanService.generate_weekly_plan({
          daily_calories: diet_plan.daily_calories,
          health_goal: diet_plan.health_goal,
          restrictions: diet_plan.restrictions&.split(',')&.map(&:strip)
        })
        render json: plan
      end

      # GET /api/v1/diet-plans/:id/nutrition-summary
      def nutrition_summary
        diet_plan = current_user.diet_plans.find(params[:id])
        summary = {
          daily_targets: {
            calories: diet_plan.daily_calories,
            protein: diet_plan.protein_target,
            carbs: diet_plan.carb_target,
            fat: diet_plan.fat_target,
            fiber: diet_plan.fiber_target
          },
          macros: {
            protein_percent: ((diet_plan.protein_target * 4) / diet_plan.daily_calories * 100).round(1),
            carbs_percent: ((diet_plan.carb_target * 4) / diet_plan.daily_calories * 100).round(1),
            fat_percent: ((diet_plan.fat_target * 9) / diet_plan.daily_calories * 100).round(1)
          },
          restrictions: diet_plan.restrictions&.split(',')&.map(&:strip) || []
        }
        render json: summary
      end

      private

      def set_diet_plan
        @diet_plan = current_user.diet_plans.find(params[:id])
      end

      def diet_plan_params
        params.require(:diet_plan).permit(:health_goal, :daily_calories, :restrictions)
      end

      def format_diet_plan(plan)
        {
          id: plan.id,
          health_goal: plan.health_goal,
          daily_calories: plan.daily_calories,
          protein_target: plan.protein_target,
          carb_target: plan.carb_target,
          fat_target: plan.fat_target,
          fiber_target: plan.fiber_target,
          restrictions: plan.restrictions&.split(',')&.map(&:strip) || [],
          active: plan.active,
          created_at: plan.created_at
        }
      end
    end
  end
end
