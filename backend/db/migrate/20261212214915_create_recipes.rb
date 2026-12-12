class CreateRecipes < ActiveRecord::Migration[8.1]
  def change
    create_table :recipes do |t|
      t.string :title
      t.text :description
      t.integer :servings
      t.integer :prep_time_minutes

      t.timestamps
    end

    add_check_constraint :recipes, 
      "servings > 0",
      name: "recipes_servings_positive"

    add_check_constraint :recipes,
      "prep_time_minutes >= 0",
      name: "recipes_prep_time_non_negative"
  end
end
