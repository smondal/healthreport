class CreateMedicalReports < ActiveRecord::Migration[8.1]
  def change
    create_table :medical_reports, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :filename
      t.string :file_key
      t.integer :file_size
      t.string :mime_type
      t.integer :processing_status, default: 0  # 0 = pending, 1 = processing, 2 = completed, 3 = failed
      t.datetime :processed_at
      t.text :processing_error
      t.string :report_type, default: 'general'  # 'general', 'lab', 'imaging'

      t.timestamps
    end

    add_index :medical_reports, :processing_status
    add_index :medical_reports, :created_at
  end
end
