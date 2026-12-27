require "test_helper"

class IngredientTest < ActiveSupport::TestCase
  describe "validations" do
    it "is invalid without a name" do
      ingredient = Ingredient.new(name: nil)

      refute ingredient.valid?
      assert_includes ingredient.errors.attribute_names, :name
    end

    it "is invalid with blank name" do 
      ingredient = Ingredient.new(name: " ")

      refute ingredient.valid?
      assert_includes ingredient.errors.attribute_names, :name
    end

    it "requires an unique name" do 
      Ingredient.create!(name: "Crispy tofu")

      ingredient = Ingredient.new(name: "Crispy tofu")

      refute ingredient.valid?
      assert_includes ingredient.errors.attribute_names, :name
    end

    it "is invalid when the name already exists with different casing" do
      Ingredient.create!(name: "Crispy tofu")

      ingredient = Ingredient.new(name: "crispy tofu")

      refute ingredient.valid?
      assert_includes ingredient.errors.attribute_names, :name
    end
  end

  describe "associations" do
    it "cannot destroy an ingredient used by a recipe" do 
      ingredient = Ingredient.create!(name: "Crispy tofu")
      recipe = Recipe.create!(
        title: "Tofu Rice Bowl",
        servings: 2,
      )
      RecipeIngredient.create!(
        recipe: recipe,
        ingredient: ingredient,
        quantity: 250,
        unit: "g",
        position: 1
      )

      assert_no_difference "Ingredient.count" do
        ingredient.destroy
      end 

      assert_includes ingredient.errors.attribute_names, :base
    end

    it "can destroy an ingredient not used in any recipe" do 
      ingredient = Ingredient.create!(name: "Crispy tofu")

      assert_difference "Ingredient.count", -1 do
        ingredient.destroy!
      end
    end

    it "returns recipes associated with an ingredient" do
      flour = Ingredient.create!(name: "Flour")

      pancakes = Recipe.create!(
        title: "pancakes",
        servings: 2,
      )

      waffles = Recipe.create!(
        title: "waffles",
        servings: 2,
      )

      RecipeIngredient.create!(
        recipe: pancakes,
        ingredient: flour,
        quantity: 250,
        unit: "g",
        position: 1
      )

      RecipeIngredient.create!(
        recipe: waffles,
        ingredient: flour,
        quantity: 250,
        unit: "g",
        position: 1
      )

      assert_equal 2, flour.recipes.count
      assert_equal [pancakes, waffles].to_set, flour.recipes.to_set
    end
  end
end