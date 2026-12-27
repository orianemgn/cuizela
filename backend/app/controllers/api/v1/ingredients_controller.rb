module Api
  module V1
    class IngredientsController < ApplicationController
      def index
        ingredients = Ingredient.all

        if params[:query].present?
          ingredients = ingredients.where(
            "name ILIKE ?",
            "%#{params[:query]}%"
          )
        end

        render json: { data: ingredients }, status: :ok
      end

      def create 
        ingredient = Ingredient.create(ingredient_params)

        if ingredient.persisted?
            render json: { data: ingredient }, status: :created
        else
          render json: { errors: ingredient.errors.to_hash },
                 status: :unprocessable_entity
        end
        
      end

      private 

      def ingredient_params 
        params.require(:ingredient).permit(:name)
      end
    end
  end
end