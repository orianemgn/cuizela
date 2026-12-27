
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

      refute recipe.valid?
      assert_includes recipe.errors.attribute_names, :title
    end

    it "rejects a blank title" do
      recipe = Recipe.new(
        title: "   ",
        servings: 2
      )

      refute recipe.valid?
      assert_includes recipe.errors.attribute_names, :title
    end

    it "requires servings to be present" do
      recipe = Recipe.new(title: "Tofu Rice Bowl")

      refute recipe.valid?
      assert_includes recipe.errors.attribute_names, :servings
    end

    it "requires at least one serving" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 0
      )

      refute recipe.valid?
      assert_includes recipe.errors.attribute_names, :servings
    end

    it "rejects negative servings" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: -2
      )

      refute recipe.valid?
      assert_includes recipe.errors.attribute_names, :servings
    end

    it "rejects a negative preparation time" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2,
        prep_time_minutes: -10
      )

      refute recipe.valid?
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

  describe "recipe steps" do
    it "returns steps ordered by position" do
      recipe = create_recipe(title: "Pasta")

      recipe.recipe_steps.create!(
        position: 2,
        instruction: "Cook pasta"
      )

      recipe.recipe_steps.create!(
        position: 1,
        instruction: "Boil water"
      )

      assert_equal(
        ["Boil water", "Cook pasta"],
        recipe.reload.recipe_steps.map(&:instruction)
      )
    end

    it "destroys associated steps when the recipe is destroyed" do
      recipe = create_recipe(title: "Pasta")

      recipe.recipe_steps.create!(
        position: 1,
        instruction: "Boil water"
      )

      recipe.recipe_steps.create!(
        position: 2,
        instruction: "Cook pasta"
      )

      assert_difference "RecipeStep.count", -2 do
        recipe.destroy!
      end
    end

    it "creates steps through nested attributes" do
      recipe = Recipe.create!(
        title: "Pasta",
        servings: 2,
        recipe_steps_attributes: [
          { position: 1, instruction: "Boil water" },
          { position: 2, instruction: "Cook pasta" }
        ]
      )

      assert_equal(
        ["Boil water", "Cook pasta"],
        recipe.reload.recipe_steps.map(&:instruction)
      )
    end

    it "rejects duplicate step positions" do
      recipe = Recipe.new(
        title: "Pasta",
        servings: 2,
        recipe_steps_attributes: [
          { position: 1, instruction: "Boil water" },
          { position: 1, instruction: "Cook pasta" }
        ]
      )

      refute recipe.valid?
      assert_includes recipe.errors.attribute_names, :recipe_steps
    end
  end

  describe "recipe ingredients" do
    before do
      @flour = Ingredient.create!(name: "Flour")
      @milk = Ingredient.create!(name: "Milk")
    end

    it "returns recipe ingredients ordered by position" do
      recipe = create_recipe(title: "Pancakes")

      recipe.recipe_ingredients.create!(
        ingredient: @milk,
        quantity: 250,
        unit: "ml",
        position: 2
      )

      recipe.recipe_ingredients.create!(
        ingredient: @flour,
        quantity: 200,
        unit: "g",
        position: 1
      )

      assert_equal(
        [1, 2],
        recipe.reload.recipe_ingredients.pluck(:position)
      )
    end

    it "destroys recipe ingredients without destroying ingredients" do
      recipe = create_recipe(title: "Pancakes")

      recipe.recipe_ingredients.create!(
        ingredient: @flour,
        quantity: 250,
        unit: "g",
        position: 1
      )

      assert_difference "RecipeIngredient.count", -1 do
        assert_no_difference "Ingredient.count" do
          recipe.destroy!
        end
      end

      assert Ingredient.exists?(@flour.id)
    end

    describe "nested attributes" do
      it "creates recipe ingredients using existing ingredients" do
        recipe = nil
      
        assert_no_difference "Ingredient.count" do
          assert_difference "RecipeIngredient.count", 2 do
            recipe = Recipe.create!(
              title: "Pancakes",
              servings: 2,
              recipe_ingredients_attributes: [
                {
                  ingredient_id: @flour.id,
                  quantity: 200,
                  unit: "g",
                  position: 1
                },
                {
                  ingredient_id: @milk.id,
                  quantity: 250,
                  unit: "ml",
                  position: 2
                }
              ]
            )
          end
        end
      
        assert_equal(
          [@flour.id, @milk.id],
          recipe.reload.recipe_ingredients.map(&:ingredient_id)
        )
      end

      it "rejects duplicate ingredient positions" do
        recipe = Recipe.new(
          title: "Pancakes",
          servings: 2,
          recipe_ingredients_attributes: [
            {
              ingredient_id: @flour.id,
              quantity: 200,
              unit: "g",
              position: 1
            },
            {
              ingredient_id: @milk.id,
              quantity: 250,
              unit: "ml",
              position: 1
            }
          ]
        )

        refute recipe.valid?

        assert_includes(
          recipe.errors.attribute_names,
          :recipe_ingredients
        )
      end

      it "updates an existing recipe ingredient" do
        recipe = create_recipe(title: "Pancakes")

        recipe_ingredient = recipe.recipe_ingredients.create!(
          ingredient: @flour,
          quantity: 200,
          unit: "g",
          position: 1
        )

        recipe.update!(
          recipe_ingredients_attributes: [
            {
              id: recipe_ingredient.id,
              quantity: 300
            }
          ]
        )

        assert_equal 300, recipe_ingredient.reload.quantity
      end

      it "destroys a recipe ingredient through nested attributes" do
        recipe = create_recipe(title: "Pancakes")

        recipe_ingredient = recipe.recipe_ingredients.create!(
          ingredient: @flour,
          quantity: 200,
          unit: "g",
          position: 1
        )

        assert_difference "RecipeIngredient.count", -1 do
          recipe.update!(
            recipe_ingredients_attributes: [
              {
                id: recipe_ingredient.id,
                _destroy: true
              }
            ]
          )
        end

        assert_not RecipeIngredient.exists?(recipe_ingredient.id)
        assert Ingredient.exists?(@flour.id)
        assert Recipe.exists?(recipe.id)
      end

      it "rejects invalid nested ingredient data" do
        recipe = Recipe.new(
          title: "Pancakes",
          servings: 2,
          recipe_ingredients_attributes: [
            {
              ingredient_id: @flour.id,
              quantity: -10,
              unit: "g",
              position: 1
            }
          ]
        )

        refute recipe.valid?
        assert_includes recipe.errors.attribute_names, 
                        :"recipe_ingredients.quantity"
      end
    end
  end

  private

  def create_recipe(title:, servings: 2, prep_time_minutes: nil)
    Recipe.create!(
      title: title,
      servings: servings,
      prep_time_minutes: prep_time_minutes
    )
  end
end
