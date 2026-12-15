
module Api
  module V1
    class RecipesController < ApplicationController
      before_action :find_recipe, only: [:show, :update, :destroy]

      def index
        recipes = Recipe.all

        render json: { data: recipes }
      end

      def show
        render json: { data: recipe_json(@recipe) }
      end

      def create
        recipe = Recipe.create(recipe_params)

        if recipe.persisted?
          render json: { data: recipe_json(recipe) }, status: :created
        else
          render json: { errors: recipe.errors.to_hash },
                 status: :unprocessable_entity
        end
      end

      def update
        if @recipe.update(recipe_params)
          render json: { data: recipe_json(@recipe) }, status: :ok
        else
          render json: { errors: @recipe.errors.to_hash },
                 status: :unprocessable_entity
        end
      end

      def destroy
        @recipe.destroy!

        head :no_content
      end

      private

      def recipe_params
        params.require(:recipe).permit(
          :title,
          :description,
          :servings,
          :prep_time_minutes,
          recipe_steps_attributes: [:id, :position, :instruction, :_destroy]
        )
      end

      def find_recipe
        @recipe = Recipe.find(params[:id])
      end

      def recipe_json(recipe)
        steps = recipe.recipe_steps.sort_by(&:position)

        recipe.as_json.merge(
          "recipe_steps" => steps.map do |step|
            step.as_json(only: [:id, :position, :instruction])
          end
        )
      end
    end
  end
end
