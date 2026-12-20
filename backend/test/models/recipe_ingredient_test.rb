
require "test_helper"

class RecipeIngredientTest < ActiveSupport::TestCase
  before do
    @recipe = Recipe.create!(
      title: "Pancakes",
      servings: 2
    )

    @ingredient = Ingredient.create!(
      name: "Flour"
    )
  end

  describe "validations" do
    describe "quantity" do
      it "is valid when quantity is a decimal" do
        recipe_ingredient = build_recipe_ingredient(quantity: 1.5)

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is invalid when quantity is zero" do
        recipe_ingredient = build_recipe_ingredient(quantity: 0)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :quantity
      end

      it "is invalid when quantity is negative" do
        recipe_ingredient = build_recipe_ingredient(quantity: -2)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :quantity
      end

      it "is invalid when quantity is nil" do
        recipe_ingredient = build_recipe_ingredient(quantity: nil)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :quantity
      end
    end

    describe "weight_g" do
      it "is valid when weight_g is positive" do
        recipe_ingredient = build_recipe_ingredient(weight_g: 10)

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is valid when weight_g is nil" do
        recipe_ingredient = build_recipe_ingredient(weight_g: nil)

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is valid when weight_g is a decimal" do
        recipe_ingredient = build_recipe_ingredient(weight_g: 2.5)

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is invalid when weight_g is zero" do
        recipe_ingredient = build_recipe_ingredient(weight_g: 0)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :weight_g
      end

      it "is invalid when weight_g is negative" do
        recipe_ingredient = build_recipe_ingredient(weight_g: -2)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :weight_g
      end
    end

    describe "unit" do 
      it "is invalid when unit is nil" do
        recipe_ingredient = build_recipe_ingredient(unit: nil)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :unit
      end

      it "is invalid when unit is not g, ml or piece" do
        recipe_ingredient = build_recipe_ingredient(unit: "something")

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :unit
      end

      it "is valid when unit is g" do
        recipe_ingredient = build_recipe_ingredient(unit: "g")

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is valid when unit is ml" do
        recipe_ingredient = build_recipe_ingredient(unit: "ml")

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is valid when unit is piece" do
        recipe_ingredient = build_recipe_ingredient(unit: "piece")

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end
    end 

    describe "position" do 
      it "is invalid when position is nil" do
        recipe_ingredient = build_recipe_ingredient(position: nil)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :position
      end

      it "is invalid when position is negative" do
        recipe_ingredient = build_recipe_ingredient(position: -1)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :position
      end

      it "is invalid when position is zero" do
        recipe_ingredient = build_recipe_ingredient(position: 0)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :position
      end

      it "is invalid when position is already taken in the same recipe" do
        build_recipe_ingredient(position: 1).save!

        recipe_ingredient = build_recipe_ingredient(position: 1)

        refute recipe_ingredient.valid?
        assert_includes recipe_ingredient.errors.attribute_names, :position
      end

      it "is valid when position is positive" do
        recipe_ingredient = build_recipe_ingredient(position: 10)

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end

      it "is valid when the same position is used in different recipes" do
        build_recipe_ingredient(position: 1).save!

        another_recipe = Recipe.create!(
          title: "Waffles",
          servings: 2
        )

        recipe_ingredient = build_recipe_ingredient(
          recipe: another_recipe,
          position: 1
        )

        assert recipe_ingredient.valid?,
               recipe_ingredient.errors.full_messages.inspect
      end
    end
  end

  describe "associations" do 
    it "is invalid without a recipe" do
      recipe_ingredient = build_recipe_ingredient(recipe: nil)

      refute recipe_ingredient.valid?
      assert_includes recipe_ingredient.errors.attribute_names, :recipe
    end

    it "is invalid without an ingredient" do
      recipe_ingredient = build_recipe_ingredient(ingredient: nil)

      refute recipe_ingredient.valid?
      assert_includes recipe_ingredient.errors.attribute_names, :ingredient
    end
  end

  describe "ingredient reuse" do
    it "allows the same ingredient at different positions in a recipe" do
      build_recipe_ingredient(position: 1).save!

      recipe_ingredient = build_recipe_ingredient(position: 2)

      assert recipe_ingredient.valid?,
             recipe_ingredient.errors.full_messages.inspect
    end
  end

  private 
  
  def build_recipe_ingredient(attributes = {})
    RecipeIngredient.new({
      recipe: @recipe,
      ingredient: @ingredient,
      quantity: 200,
      unit: "g",
      position: 1
    }.merge(attributes))
  end
end