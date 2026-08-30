class CreateDietPlans < ActiveRecord::Migration[8.1]
  def change
    create_table :diet_plans, id: :uuid do |t|
      t.uuid :user_id, null: false
      t.uuid :report_id, null: true
      t.string :title
      t.text :description
      t.integer :diet_type
      t.integer :difficulty_level
      t.integer :daily_calories
      t.jsonb :macro_breakdown
      t.jsonb :foods_to_eat
      t.jsonb :foods_to_avoid
      t.jsonb :sample_meals
      t.text :health_tips

      t.timestamps

      t.foreign_key :users, column: :user_id
      t.foreign_key :medical_reports, column: :report_id
    end
  end
end
