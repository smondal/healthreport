class CreateFoods < ActiveRecord::Migration[8.1]
  def change
    create_table :foods do |t|
      t.string :name
      t.string :food_group
      t.string :category
      t.decimal :calories_per_100g
      t.decimal :protein_g
      t.decimal :carbs_g
      t.decimal :fat_g
      t.decimal :fiber_g
      t.integer :glycemic_index
      t.text :suitable_for
      t.text :tags

      t.timestamps
    end
  end
end
