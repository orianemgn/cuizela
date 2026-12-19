require "test_helper"

class Api::V1::RecipesControllerTest < ActionDispatch::IntegrationTest
  describe "GET /api/v1/recipes" do
    it "returns all recipes" do
      recipe1 = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      recipe2 = Recipe.create!(
        title: "Salmon Rice Bowl",
        servings: 2
      )

      get "/api/v1/recipes"

      assert_response :success

      body = JSON.parse(response.body)
      returned_ids = body["data"].map { |recipe| recipe["id"] }

      assert_equal [recipe1.id, recipe2.id].sort, returned_ids.sort
    end

    it "returns an empty array when no recipes exist" do
      get "/api/v1/recipes"
      
      assert_response :success
      body = JSON.parse(response.body)

      assert_equal [], body["data"]
    end
  end

  describe "GET /api/v1/recipes/:id" do
    it "returns the requested recipe" do
      recipe = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      get "/api/v1/recipes/#{recipe.id}"

      assert_response :success

      body = JSON.parse(response.body)

      assert_equal recipe.id, body["data"]["id"]
      assert_equal recipe.title, body["data"]["title"]
      assert_equal recipe.servings, body["data"]["servings"]
    end
    
    it "returns 404 when the recipe doesn't exist" do
      get "/api/v1/recipes/999999"

      assert_response :not_found
    end

    it "returns steps in the right order" do 
      recipe = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      recipe_step = RecipeStep.create!(
        recipe: recipe,
        position: 2, 
        instruction: "Boil water"
      )

      recipe_step2 = RecipeStep.create!(
        recipe: recipe,
        position: 1, 
        instruction: "Cook rice"
      )

      get "/api/v1/recipes/#{recipe.id}"

      body = JSON.parse(response.body)
      steps = body["data"]["recipe_steps"]

      assert_equal [1, 2], steps.map { |step| step["position"] }
    end
  end

  describe "POST /api/v1/recipes" do 
    it "creates a recipe with valid attributes" do 
      assert_difference "Recipe.count", 1 do
        post "/api/v1/recipes", params: {
          recipe: {
            title: "Tofu Rice Bowl",
            servings: 2
          }
        }, as: :json
      end

      assert_response :created

      body = JSON.parse(response.body)
      assert_equal "Tofu Rice Bowl", body["data"]["title"]
    end
    
    it "does not create a recipe with invalid attributes" do
      assert_no_difference "Recipe.count" do
        post "/api/v1/recipes", params: {
          recipe: {
            title: "",
            servings: 0
          }
        }, as: :json
      end

      assert_response :unprocessable_entity

      body = JSON.parse(response.body)
      errors = body["errors"]

      assert_includes errors["title"], "can't be blank"
      assert_includes errors["servings"], "must be greater than 0"
    end

    it "creates a recipe with preparation steps" do
      recipe_params = {
        recipe: {
          title: "Pasta",
          servings: 2,
          recipe_steps_attributes: [
            { position: 1, instruction: "Boil water" },
            { position: 2, instruction: "Cook pasta" }
          ]
        }
      }

      assert_difference(
        "Recipe.count" => 1,
        "RecipeStep.count" => 2
      ) do
        post "/api/v1/recipes", params: recipe_params, as: :json
      end

      assert_response :created

      body = JSON.parse(response.body)
      assert_equal "Pasta", body["data"]["title"]

      recipe = Recipe.find(body["data"]["id"])
      
      assert_equal(
        ["Boil water", "Cook pasta"],
        recipe.recipe_steps.map(&:instruction)
      )
    end

    it "cannot create a recipe with same steps position" do
      recipe_params = {
        recipe: {
          title: "Pasta",
          servings: 2,
          recipe_steps_attributes: [
            { position: 1, instruction: "Boil water" },
            { position: 1, instruction: "Cook pasta" }
          ]
        }
      }

      assert_no_difference ["Recipe.count", "RecipeStep.count"] do
        post "/api/v1/recipes", params: recipe_params, as: :json
      end

      assert_response :unprocessable_entity
    end

    it "does not create a recipe with an invalid step" do
      recipe_params = {
        recipe: {
          title: "Pasta",
          servings: 2,
          recipe_steps_attributes: [
            { position: 1, instruction: "Boil water" },
            { position: 2, instruction: "" }
          ]
        }
      }
    
      assert_no_difference ["Recipe.count", "RecipeStep.count"] do
        post "/api/v1/recipes", params: recipe_params, as: :json
      end
    
      assert_response :unprocessable_entity
    end

    it "returns preparation steps in the response" do
      recipe_params = {
        recipe: {
          title: "Pasta",
          servings: 2,
          recipe_steps_attributes: [
            { position: 2, instruction: "Cook pasta" },
            { position: 1, instruction: "Boil water" }
          ]
        }
      }
    
      post "/api/v1/recipes", params: recipe_params, as: :json
    
      assert_response :created
    
      body = JSON.parse(response.body)
      steps = body["data"]["recipe_steps"]
    
      assert_equal "Pasta", body["data"]["title"]
      assert_equal [1, 2], steps.map { |step| step["position"] }
      assert_equal ["Boil water", "Cook pasta"],
                   steps.map { |step| step["instruction"] }
    end
  end

  describe "PATCH /api/v1/recipes/:id" do
    it "updates a recipe with valid attributes" do
      recipe = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      patch "/api/v1/recipes/#{recipe.id}", 
            params: { recipe: { servings: 4 } }, 
            as: :json

      assert_response :success
      body = JSON.parse(response.body)
      assert_equal 4, body["data"]["servings"]
      assert_equal 4, recipe.reload.servings
    end

    it "does not update a recipe with invalid attributes" do 
      recipe = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      patch "/api/v1/recipes/#{recipe.id}", 
            params: { recipe: { servings: -4 } }, 
            as: :json

      assert_response :unprocessable_entity

      body = JSON.parse(response.body)
      errors = body["errors"]

      assert_includes errors["servings"], "must be greater than 0"
      assert_equal 2, recipe.reload.servings
    end

    it "returns 404 when the recipe doesn't exist" do
      patch "/api/v1/recipes/99999", 
            params: { recipe: { servings: 4 } }, 
            as: :json

      assert_response :not_found
    end

    it "updates and removes recipe steps" do
      recipe = Recipe.create!(title: "Pasta", servings: 2)

      step1 = RecipeStep.create!(
        recipe: recipe,
        position: 1,
        instruction: "Boil water"
      )

      step2 = RecipeStep.create!(
        recipe: recipe,
        position: 2,
        instruction: "Cook pasta"
      )

      step3 = RecipeStep.create!(
        recipe: recipe,
        position: 3,
        instruction: "Add sauce"
      )

      recipe_params = {
        recipe: {
          recipe_steps_attributes: [
            { id: step1.id, position: 1, instruction: "Boil water" },
            { id: step2.id, position: 2, instruction: "Add tomatoes" },
            { id: step3.id, _destroy: true }
          ]
        }
      }
    
      patch "/api/v1/recipes/#{recipe.id}",
            params: recipe_params,
            as: :json
    
      assert_response :success
    
      recipe.reload
    
      assert_equal 2, recipe.recipe_steps.count
      assert_equal ["Boil water", "Add tomatoes"],
                   recipe.recipe_steps.map(&:instruction)
    
      assert_equal [step1.id, step2.id],
                   recipe.recipe_steps.map(&:id)
    
      assert_not RecipeStep.exists?(step3.id)
    end

    it "adds a new step to an existing recipe" do
      recipe = Recipe.create!(title: "Pasta", servings: 2)
    
      step1 = RecipeStep.create!(
        recipe: recipe,
        position: 1,
        instruction: "Boil water"
      )
    
      step2 = RecipeStep.create!(
        recipe: recipe,
        position: 2,
        instruction: "Cook pasta"
      )
    
      recipe_params = {
        recipe: {
          recipe_steps_attributes: [
            { id: step1.id, position: 1, instruction: "Boil water" },
            { id: step2.id, position: 2, instruction: "Cook pasta" },
            { position: 3, instruction: "Add sauce" }
          ]
        }
      }
    
      assert_difference "RecipeStep.count", 1 do
        patch "/api/v1/recipes/#{recipe.id}",
              params: recipe_params,
              as: :json
      end
    
      assert_response :success
    
      recipe.reload
    
      assert_equal 3, recipe.recipe_steps.count
    
      assert_equal(
        ["Boil water", "Cook pasta", "Add sauce"],
        recipe.recipe_steps.map(&:instruction)
      )
    
      assert_equal(
        [step1.id, step2.id],
        recipe.recipe_steps.first(2).map(&:id)
      )
    end

    it "does not update a step with an empty instruction" do
      recipe = Recipe.create!(title: "Pasta", servings: 2)

      step = recipe.recipe_steps.create!(
        position: 1,
        instruction: "Boil water"
      )

      patch "/api/v1/recipes/#{recipe.id}",
            params: {
              recipe: {
                recipe_steps_attributes: [
                  { id: step.id, instruction: "" }
                ]
              }
            },
            as: :json
          
      assert_response :unprocessable_entity
      assert_equal "Boil water", step.reload.instruction
    end

    it "does not allow duplicate positions when updating steps" do
      recipe = Recipe.create!(title: "Pasta", servings: 2)
        
      step1 = recipe.recipe_steps.create!(
        position: 1,
        instruction: "Boil water"
      )
        
      step2 = recipe.recipe_steps.create!(
        position: 2,
        instruction: "Cook pasta"
      )
        
      patch "/api/v1/recipes/#{recipe.id}",
            params: {
              recipe: {
                recipe_steps_attributes: [
                  { id: step2.id, position: 1 }
                ]
              }
            },
            as: :json
          
      assert_response :unprocessable_entity
          
      assert_equal 1, step1.reload.position
      assert_equal 2, step2.reload.position
    end
  end

  describe "DELETE /api/v1/recipes/:id" do
    it "deletes an existing recipe" do 
      recipe = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2
      )
      
      assert_difference "Recipe.count", -1 do
        delete "/api/v1/recipes/#{recipe.id}"
      end

      assert_response :no_content
    end

    it "returns 404 when the recipe doesn't exist" do
      delete "/api/v1/recipes/99999"

      assert_response :not_found
    end

    it "destroys steps created independently" do
      recipe = Recipe.create!(title: "Pasta", servings: 2)
        
      step = RecipeStep.create!(
        recipe: recipe,
        position: 1,
        instruction: "Boil water"
      )
        
      assert RecipeStep.exists?(step.id)
        
      assert_difference ["Recipe.count", "RecipeStep.count"], -1 do
        delete "/api/v1/recipes/#{recipe.id}"
      end
    
      assert_response :no_content
      assert_not RecipeStep.exists?(step.id)
    end
  end
end