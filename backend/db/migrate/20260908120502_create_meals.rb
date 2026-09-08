class CreateMeals < ActiveRecord::Migration[8.1]
  def change
    create_table :meals do |t|
      t.string :name
      t.text :description
      t.string :cuisine
      t.decimal :calories
      t.decimal :protein_g
      t.decimal :carbs_g
      t.decimal :fat_g
      t.decimal :fiber_g
      t.text :ingredients
      t.integer :preparation_time_minutes
      t.string :difficulty_level
      t.text :tags

      t.timestamps
    end
  end
end
