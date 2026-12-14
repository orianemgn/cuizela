# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_14_211154) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "recipe_steps", force: :cascade do |t|
    t.bigint "recipe_id", null: false
    t.integer "position", null: false
    t.text "instruction", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["recipe_id", "position"], name: "index_recipe_steps_on_recipe_id_and_position", unique: true
    t.check_constraint "\"position\" > 0", name: "recipe_steps_position_positive"
  end

  create_table "recipes", force: :cascade do |t|
    t.string "title"
    t.text "description"
    t.integer "servings"
    t.integer "prep_time_minutes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.check_constraint "prep_time_minutes >= 0", name: "recipes_prep_time_non_negative"
    t.check_constraint "servings > 0", name: "recipes_servings_positive"
  end

  add_foreign_key "recipe_steps", "recipes"
end
