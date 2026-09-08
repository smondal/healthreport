module Api
  module V1
    class FoodsController < ApplicationController
      before_action :authenticate_request!

      # GET /api/v1/foods?category=vegetable&limit=20
      def index
        foods = Food.all
        foods = foods.where(food_group: params[:food_group]) if params[:food_group].present?
        foods = foods.where(category: params[:category]) if params[:category].present?
        
        limit = (params[:limit] || 20).to_i
        foods = foods.limit(limit)

        render json: foods.map { |f| format_food(f) }
      end

      # GET /api/v1/foods/:id
      def show
        food = Food.find(params[:id])
        render json: format_food(food).merge(detailed: true)
      end

      # GET /api/v1/foods/search?q=chicken
      def search
        query = params[:q]
        return render json: { error: 'Query required' }, status: 400 if query.blank?

        foods = Food.where("name ILIKE ?", "%#{query}%")
        foods = foods.limit(10)

        render json: foods.map { |f| format_food(f) }
      end

      private

      def format_food(food)
        {
          id: food.id,
          name: food.name,
          food_group: food.food_group,
          category: food.category,
          calories: food.calories_per_100g,
          protein: food.protein_g,
          carbs: food.carbs_g,
          fat: food.fat_g,
          fiber: food.fiber_g,
          glycemic_index: food.glycemic_index,
          tags: food.tags&.split(',')&.map(&:strip) || [],
          suitable_for: food.suitable_for&.split(',')&.map(&:strip) || []
        }
      end
    end
  end
end
