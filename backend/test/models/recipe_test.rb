
require "test_helper"

class RecipeTest < ActiveSupport::TestCase
  describe "validations" do
    it "is valid with a title and servings" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      assert recipe.valid?
    end

    it "requires a title" do
      recipe = Recipe.new(servings: 2)

      assert_not recipe.valid?
      assert_includes recipe.errors[:title], "can't be blank"
    end

    it "rejects a blank title" do
      recipe = Recipe.new(
        title: "   ",
        servings: 2
      )

      assert_not recipe.valid?
      assert_includes recipe.errors[:title], "can't be blank"
    end

    it "requires at least one serving" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 0
      )

      assert_not recipe.valid?
      assert_includes recipe.errors.attribute_names, :servings
    end

    it "requires servings to be present" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl"
      )

      assert_not recipe.valid?
      assert_includes recipe.errors.attribute_names, :servings
    end

    it "rejects a negative serving" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: -2
      )

      assert_not recipe.valid?
      assert_includes recipe.errors.attribute_names, :servings
    end

    it "rejects a negative preparation time" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2,
        prep_time_minutes: -10
      )

      assert_not recipe.valid?
      assert_includes recipe.errors.attribute_names, :prep_time_minutes
    end

    it "allows preparation time to be omitted" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2,
        prep_time_minutes: nil
      )

      assert recipe.valid?
    end
  end

  describe "associations" do
    it "returns steps ordered by position" do
      recipe = create_recipe(title: "Pasta", servings: 2)

      RecipeStep.create!(
        recipe: recipe,
        position: 2,
        instruction: "Cook pasta"
      )

      RecipeStep.create!(
        recipe: recipe,
        position: 1,
        instruction: "Boil water"
      )

      recipe.reload

      steps = recipe.recipe_steps

      assert_equal ["Boil water", "Cook pasta"],
                   steps.map(&:instruction)
    end

    it "destroys associated steps when the recipe is destroyed" do
      recipe = create_recipe(title: "Pasta", servings: 2)

      recipe.recipe_steps.create!(
        recipe: recipe,
        position: 1,
        instruction: "Boil water"
      )

      recipe.recipe_steps.create!(
        recipe: recipe,
        position: 2,
        instruction: "Cook pasta"
      )

      assert_difference "RecipeStep.count", -2 do
        recipe.destroy!
      end
    end
  end

  describe "recipe ingredients" do
    it "returns ingredients ordered by position" do
      recipe = Recipe.create!(
        title: "Pancakes",
        servings: 2
      )
    
      flour = Ingredient.create!(name: "Flour")
      milk = Ingredient.create!(name: "Milk")
    
      RecipeIngredient.create!(
        recipe: recipe,
        ingredient: milk,
        quantity: 250,
        unit: "ml",
        position: 2
      )
    
      RecipeIngredient.create!(
        recipe: recipe,
        ingredient: flour,
        quantity: 200,
        unit: "g",
        position: 1
      )
    
      assert_equal(
        [1, 2],
        recipe.recipe_ingredients.pluck(:position)
      )
    end
  end

  private 
  def create_recipe(title:, servings:, prep_time_minutes: nil)
    Recipe.create!(title:, servings:, prep_time_minutes:)
  end
end
