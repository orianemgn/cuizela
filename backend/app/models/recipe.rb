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

  accepts_nested_attributes_for :recipe_steps, allow_destroy: true

  def reorder_steps!(recipe_steps_attributes)
    updates = recipe_steps_attributes.map do |attributes|
      attributes.to_h.symbolize_keys
    end
  
    transaction do
      steps = recipe_steps.to_a
    
      requested_ids = updates.map { |attrs| attrs[:id].to_i }
      requested_positions = updates.map { |attrs| attrs[:position].to_i }
    
      unless requested_ids.sort == steps.map(&:id).sort
        raise ArgumentError, "All existing steps must be provided"
      end
    
      unless requested_positions.all?(&:positive?) &&
             requested_positions.uniq.size == requested_positions.size
        raise ArgumentError, "Positions must be positive and unique"
      end
    
      temporary_position = [
        steps.map(&:position).max || 0,
        requested_positions.max || 0
      ].max + 1
    
      steps.each do |step|
        step.update_columns(position: temporary_position)
        temporary_position += 1
      end
    
      updates.each do |attributes|
        step = recipe_steps.find(attributes[:id])
        step.update!(position: attributes[:position])
      end
    end
  end
  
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
