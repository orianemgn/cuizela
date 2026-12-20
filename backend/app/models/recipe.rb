class Recipe < ApplicationRecord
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

  validate :recipe_step_positions_must_be_unique

  has_many :recipe_steps, -> { order(:position) }, dependent: :destroy

  has_many :recipe_ingredients,
           -> { order(:position) },
           dependent: :destroy

  has_many :ingredients, through: :recipe_ingredients

  accepts_nested_attributes_for :recipe_steps, allow_destroy: true
  
  private 
  def recipe_step_positions_must_be_unique
    positions = recipe_steps
      .reject(&:marked_for_destruction?)
      .map(&:position)
    if positions.uniq.length != positions.length
      errors.add(:recipe_steps, "must have unique positions")
    end
  end
end
