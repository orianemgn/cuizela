class RecipeIngredient < ApplicationRecord
  belongs_to :recipe
  belongs_to :ingredient

  enum :unit, {
    g: "g",
    ml: "ml",
    piece: "piece"
  }, validate: true

  validates :quantity,
            numericality: { greater_than: 0 }

  validates :weight_g,
            numericality: { greater_than: 0 },
            allow_nil: true

  validates :position,
            numericality: {
              only_integer: true,
              greater_than: 0
            },
            uniqueness: { scope: :recipe_id }
end