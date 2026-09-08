module Api
  module V1
    class NutritionLogsController < ApplicationController
      before_action :authenticate_request!
      before_action :set_nutrition_log, only: [:show, :destroy]

      # GET /api/v1/nutrition-logs?date=2026-09-08
      def index
        date = params[:date] ? Date.parse(params[:date]) : Date.today
        logs = current_user.nutrition_logs.where(date: date)
        summary = NutritionLog.daily_summary(current_user.id, date)
        
        render json: {
          date: date,
          logs: logs.map { |l| format_log(l) },
          summary: summary
        }
      end

      # GET /api/v1/nutrition-logs/:id
      def show
        render json: format_log(@nutrition_log)
      end

      # POST /api/v1/nutrition-logs
      def create
        meal = Meal.find(params[:meal_id])
        log = current_user.nutrition_logs.create!(
          meal_id: meal.id,
          date: params[:date] || Date.today,
          time: params[:time],
          calories_consumed: meal.calories,
          protein_consumed: meal.protein_g,
          carbs_consumed: meal.carbs_g,
          fat_consumed: meal.fat_g
        )

        summary = NutritionLog.daily_summary(current_user.id, log.date)
        render json: { log: format_log(log), summary: summary }, status: :created
      end

      # DELETE /api/v1/nutrition-logs/:id
      def destroy
        date = @nutrition_log.date
        @nutrition_log.destroy
        summary = NutritionLog.daily_summary(current_user.id, date)
        render json: { message: 'Log deleted', summary: summary }
      end

      # GET /api/v1/nutrition-logs/weekly
      def weekly
        weekly_data = NutritionLog.weekly_summary(current_user.id)
        render json: weekly_data
      end

      # GET /api/v1/nutrition-logs/progress
      def progress
        diet_plan = current_user.diet_plans.where(active: true).last
        return render json: { error: 'No active diet plan' } unless diet_plan

        today_summary = NutritionLog.daily_summary(current_user.id, Date.today)
        progress = {
          date: Date.today,
          daily_targets: {
            calories: diet_plan.daily_calories,
            protein: diet_plan.protein_target,
            carbs: diet_plan.carb_target,
            fat: diet_plan.fat_target
          },
          consumed: {
            calories: today_summary[:total_calories],
            protein: today_summary[:total_protein],
            carbs: today_summary[:total_carbs],
            fat: today_summary[:total_fat]
          },
          remaining: {
            calories: (diet_plan.daily_calories - today_summary[:total_calories]).round,
            protein: (diet_plan.protein_target - today_summary[:total_protein]).round,
            carbs: (diet_plan.carb_target - today_summary[:total_carbs]).round,
            fat: (diet_plan.fat_target - today_summary[:total_fat]).round
          },
          progress_percent: ((today_summary[:total_calories] / diet_plan.daily_calories) * 100).round(1),
          meal_count: today_summary[:meal_count]
        }
        render json: progress
      end

      private

      def set_nutrition_log
        @nutrition_log = current_user.nutrition_logs.find(params[:id])
      end

      def format_log(log)
        {
          id: log.id,
          meal_id: log.meal_id,
          meal_name: log.meal&.name,
          date: log.date,
          time: log.time,
          calories: log.calories_consumed,
          protein: log.protein_consumed,
          carbs: log.carbs_consumed,
          fat: log.fat_consumed,
          created_at: log.created_at
        }
      end
    end
  end
end
