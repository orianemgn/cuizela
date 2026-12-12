
require "rails_helper"

RSpec.describe Recipe, type: :model do
  describe "validations" do
    it "is valid with a title and servings" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2
      )

      expect(recipe).to be_valid
    end

    it "requires a title" do
      recipe = Recipe.new(
        title: nil,
        servings: 2
      )

      expect(recipe).not_to be_valid
      expect(recipe.errors[:title]).to include("can't be blank")
    end

    it "rejects a blank title" do
      recipe = Recipe.new(
        title: "   ",
        servings: 2
      )

      expect(recipe).not_to be_valid
      expect(recipe.errors[:title]).to include("can't be blank")
    end

    it "requires at least one serving" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 0
      )

      expect(recipe).not_to be_valid
    end

    it "requires servings to be present" do 
      recipe = Recipe.new(
        title: "Tofu Rice Bowl"
      )

      expect(recipe).not_to be_valid
    end

    it "rejects a negative serving" do 
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: -2
      )

      expect(recipe).not_to be_valid
    end

    it "rejects a negative preparation time" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2,
        prep_time_minutes: -10
      )

      expect(recipe).not_to be_valid
    end

    it "allows preparation time to be omitted" do
      recipe = Recipe.new(
        title: "Tofu Rice Bowl",
        servings: 2,
        prep_time_minutes: nil
      )

      expect(recipe).to be_valid
    end
  end
end
