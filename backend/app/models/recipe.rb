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

    has_many :recipe_steps, -> { order(:position) }, dependent: :destroy
end
