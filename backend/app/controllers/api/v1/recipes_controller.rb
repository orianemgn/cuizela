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
        end 
    end 
end 