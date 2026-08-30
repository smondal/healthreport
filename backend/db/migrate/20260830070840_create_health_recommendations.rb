class CreateHealthRecommendations < ActiveRecord::Migration[8.1]
  def change
    create_table :health_recommendations, id: :uuid do |t|
      t.uuid :user_id, null: false
      t.string :recommendation_type
      t.string :category
      t.text :text
      t.integer :urgency

      t.timestamps

      t.foreign_key :users, column: :user_id
    end
  end
end
