module Api 
  module V1 
    class RecipesController < ApplicationController
      def index 
        recipes = Recipe.all

        render json: {data: recipes}
      end 

      def show
        recipe = Recipe.find(params[:id])

        render json: {data: recipe}
          end

      def create
        recipe = Recipe.create(recipe_params)
        
        if recipe.persisted?
          render json: { data: recipe }, status: :created
        else
          render json: { errors: recipe.errors.to_hash },
          status: :unprocessable_entity
        end
      end  

      def update
        recipe = Recipe.find(params[:id])
        
        if recipe.update(recipe_params)
          render json: { data: recipe }, status: :ok
        else
          render json: { errors: recipe.errors.to_hash },
          status: :unprocessable_entity
        end
      end

      private
      def recipe_params
        params.require(:recipe).permit(
          :title,
          :description,
          :servings,
          :prep_time_minutes
        )
      end
    end 
  end 
end 