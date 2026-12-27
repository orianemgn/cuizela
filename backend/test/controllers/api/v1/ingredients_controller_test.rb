require "test_helper"

class Api::V1::IngredientsControllerTest < ActionDispatch::IntegrationTest
  describe "GET /api/v1/ingredients" do
    it "returns all ingredients" do
      Ingredient.create!(name: "Flour")
      Ingredient.create!(name: "Milk")

      get "/api/v1/ingredients"

      assert_response :success

      body = JSON.parse(response.body)

      assert_equal(
        ["Flour", "Milk"],
        body["data"].map { |ingredient| ingredient["name"] }.sort
      )
    end

    it "returns an empty array when there are no ingredients" do
      get "/api/v1/ingredients"

      assert_response :ok

      body = JSON.parse(response.body)

      assert_equal [], body["data"]
    end

    it "filters ingredients by name" do
      Ingredient.create!(name: "Flour")
      Ingredient.create!(name: "Almond flour")
      Ingredient.create!(name: "Milk")

      get "/api/v1/ingredients", params: { query: "flour" }

      assert_response :ok

      body = JSON.parse(response.body)

      assert_equal(
        ["Almond flour", "Flour"],
        body["data"].map { |ingredient| ingredient["name"] }.sort
      )
    end

    it "returns all ingredients when the search query is empty" do 
      Ingredient.create!(name: "Flour")
      Ingredient.create!(name: "Milk")

      get "/api/v1/ingredients", params: { query: "" }

      assert_response :ok

      body = JSON.parse(response.body)

      assert_equal(
        ["Flour", "Milk"],
        body["data"].map { |ingredient| ingredient["name"] }.sort
      ) 
    end
  end

  describe "POST /api/v1/ingredients" do
    it "creates an ingredient with a valid name" do
      assert_difference "Ingredient.count", 1 do 
        post "/api/v1/ingredients", 
        params: { 
          ingredient: { 
            name: "Flour" 
          } 
        }, 
        as: :json
      end

      assert_response :created

      body = JSON.parse(response.body)

      assert_equal "Flour", body["data"]["name"]
    end

    it "does not create an ingredient with an empty name" do 
      assert_no_difference "Ingredient.count" do 
        post "/api/v1/ingredients", 
            params: { 
              ingredient: { 
                name: "" 
              } 
            }, 
            as: :json
      end   

      assert_response :unprocessable_entity

        body = JSON.parse(response.body)
        errors = body["errors"]

        assert_includes errors["name"], "can't be blank"
    end

    it "does not create a duplicate ingredient" do 
      Ingredient.create!(name: "Flour")

      assert_no_difference "Ingredient.count" do 
        post "/api/v1/ingredients", 
            params: { 
              ingredient: { 
                name: "Flour" 
              } 
            }, 
            as: :json
      end   

      assert_response :unprocessable_entity

      body = JSON.parse(response.body)

      assert_includes body["errors"]["name"], "has already been taken"

    end

    it "does not create an ingredient with a case-insensitive duplicate name" do
      Ingredient.create!(name: "Flour")

      assert_no_difference "Ingredient.count" do
        post "/api/v1/ingredients",
             params: {
               ingredient: { name: "flour" }
             },
             as: :json
      end
    
      assert_response :unprocessable_entity
    
      body = JSON.parse(response.body)
    
      assert_includes body["errors"]["name"], "has already been taken"
    end
  end
end