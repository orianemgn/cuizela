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
end