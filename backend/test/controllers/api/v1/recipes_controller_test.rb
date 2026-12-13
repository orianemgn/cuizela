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
  end
end