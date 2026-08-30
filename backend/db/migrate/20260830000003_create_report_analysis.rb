class CreateReportAnalysis < ActiveRecord::Migration[8.1]
  def change
    create_table :report_analyses, id: :uuid do |t|
      t.references :report, type: :uuid, null: false, foreign_key: { to_table: :medical_reports }, index: { unique: true }
      t.jsonb :claude_response
      t.text :summary
      t.jsonb :possible_conditions
      t.string :urgency, default: 'low'  # 'low', 'moderate', 'high', 'critical'
      t.jsonb :education_points
      t.text :lifestyle_recommendations

      t.timestamps
    end

    add_index :report_analyses, :urgency
  end
end
