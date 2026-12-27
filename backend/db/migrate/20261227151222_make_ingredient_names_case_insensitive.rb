class MakeIngredientNamesCaseInsensitive < ActiveRecord::Migration[8.1]
  def change
    remove_index :ingredients, name: "index_ingredients_on_name"

    add_index :ingredients,
              "LOWER(name)",
              unique: true,
              name: "index_ingredients_on_lower_name"
  end
end
