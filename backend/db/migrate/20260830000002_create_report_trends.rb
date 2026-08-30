class CreateReportTrends < ActiveRecord::Migration[8.1]
  def change
    create_table :report_trends, id: :uuid do |t|
      t.references :user, type: :uuid, null: false, foreign_key: { to_table: :users }
      t.string :test_name, null: false
      t.float :values, array: true, default: []
      t.date :dates, array: true, default: []
      t.string :trend_direction, default: 'stable'
      t.datetime :last_updated_at

      t.timestamps
    end

    add_index :report_trends, [:user_id, :test_name], unique: true
    add_index :report_trends, :test_name
  end
end
