class CreateReportAnalysis < ActiveRecord::Migration[8.1]
  def change
    create_table :report_analyses, id: :uuid do |t|
      t.references :report, type: :uuid, null: false, foreign_key: { to_table: :medical_reports }, index: { unique: true }
      t.text :analysis_text, null: false
      t.text :possible_conditions
      t.string :risk_level, default: 'low'  # 'low', 'moderate', 'high', 'critical'
      t.text :urgency_recommendation

      t.timestamps
    end

    add_index :report_analyses, :risk_level
  end
end
