class CreateNutritionLogs < ActiveRecord::Migration[8.1]
  def change
    create_table :nutrition_logs, id: :uuid do |t|
      t.uuid :user_id, null: false
      t.bigint :meal_id, null: false
      t.foreign_key :users, column: :user_id
      t.foreign_key :meals, column: :meal_id
      t.date :date
      t.time :time
      t.decimal :calories_consumed
      t.decimal :protein_consumed
      t.decimal :carbs_consumed
      t.decimal :fat_consumed

      t.timestamps
    end
  end
end
