
require "test_helper"

class RecipeStepTest < ActiveSupport::TestCase
  describe "validations" do 
    it "requires an instruction" do 
      recipe = create_recipe(title: "Pasta", servings: 2)

      step = RecipeStep.new(
        recipe: recipe,
        position: 1,
        instruction: ""
      )

      assert_not step.valid?
      assert_includes step.errors[:instruction], "can't be blank"
    end

    it "requires a positive position" do 
      recipe = create_recipe(title: "Pasta", servings: 2)

      step = RecipeStep.new(
        recipe: recipe,
        position: -1,
        instruction: "Do that"
      )

      assert_not step.valid?
      assert_includes step.errors[:position], "must be greater than 0"
    end

    it "requires a recipe" do 
      step = RecipeStep.new(
        recipe: nil,
        position: 1,
        instruction: "Do that"
      ) 

      assert_not step.valid?
      assert_includes step.errors.attribute_names, :recipe
    end

    it "requires a unique position for same recipe" do 
      recipe = create_recipe(title: "Pasta", servings: 2)

      RecipeStep.create!(
        recipe: recipe,
        position: 1,
        instruction: "Do that"
      )

      duplicate_step = RecipeStep.new(
        recipe: recipe,
        position: 1,
        instruction: "Do this"
      )

      assert_not duplicate_step.valid?
      assert_includes duplicate_step.errors.attribute_names, :position
    end

    it "allows the same position for different recipes" do
      recipe1 = create_recipe(title: "Pasta", servings: 2)
      recipe2 = create_recipe(title: "Pancakes", servings: 2)

      RecipeStep.create!(
        recipe: recipe1,
        position: 1,
        instruction: "Do that"
      )

      step2 = RecipeStep.new(
        recipe: recipe2,
        position: 1,
        instruction: "Do that"
      ) 

      assert_difference "RecipeStep.count", 1 do
        step2.save!
      end
    end

    it "rejects position zero" do
      recipe = create_recipe(title: "Pasta", servings: 2)

      step = RecipeStep.new(
        recipe: recipe,
        position: 0,
        instruction: "Boil water"
      )

      assert_not step.valid?
      assert_includes step.errors.attribute_names, :position
    end
  end

  private 
  def create_recipe(title:, servings:, prep_time_minutes: nil)
    Recipe.create!(title:, servings:, prep_time_minutes:)
  end
end
