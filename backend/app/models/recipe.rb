
class Recipe < ApplicationRecord
  has_many :recipe_steps,
           -> { order(:position) },
           dependent: :destroy

  has_many :recipe_ingredients,
           -> { order(:position) },
           dependent: :destroy

  has_many :ingredients, through: :recipe_ingredients

  accepts_nested_attributes_for :recipe_steps,
                                allow_destroy: true

  accepts_nested_attributes_for :recipe_ingredients,
                                allow_destroy: true

  validates :title, presence: true

  validates :servings,
            presence: true,
            numericality: {
              only_integer: true,
              greater_than: 0
            }

  validates :prep_time_minutes,
            numericality: {
              only_integer: true,
              greater_than_or_equal_to: 0
            },
            allow_nil: true

  validate :positions_must_be_unique

  private

  def positions_must_be_unique
    validate_unique_positions(recipe_steps, :recipe_steps)
    validate_unique_positions(recipe_ingredients, :recipe_ingredients)
  end

  def validate_unique_positions(records, association)
    positions = records
      .reject(&:marked_for_destruction?)
      .map(&:position)

    return if positions.uniq.length == positions.length

    errors.add(association, "must have unique positions")
  end
end
