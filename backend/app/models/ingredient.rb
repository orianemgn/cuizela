class Ingredient < ApplicationRecord
  has_many :recipe_ingredients, dependent: :restrict_with_error
  has_many :recipes, through: :recipe_ingredients
  
  validates :name, presence: true, uniqueness: { case_sensitive: false }
end
