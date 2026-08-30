class CreateReportFindings < ActiveRecord::Migration[8.1]
  def change
    create_table :report_findings, id: :uuid do |t|
      t.references :report, type: :uuid, null: false, foreign_key: { to_table: :medical_reports }
      t.string :test_name
      t.string :test_value
      t.string :unit
      t.float :reference_min
      t.float :reference_max
      t.integer :status, default: 0  # 0 = normal, 1 = abnormal, 2 = critical
      t.text :source_text

      t.timestamps
    end

    add_index :report_findings, :test_name
  end
end
