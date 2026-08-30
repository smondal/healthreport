class CreateReportProcessingJobs < ActiveRecord::Migration[8.1]
  def change
    create_table :report_processing_jobs, id: :uuid do |t|
      t.references :report, type: :uuid, null: false, foreign_key: { to_table: :medical_reports }
      t.string :job_id
      t.integer :status, default: 0  # 0 = pending, 1 = processing, 2 = completed, 3 = failed
      t.integer :progress_percent, default: 0
      t.text :error_message
      t.datetime :started_at
      t.datetime :completed_at

      t.timestamps
    end

    add_index :report_processing_jobs, :status
    add_index :report_processing_jobs, :job_id, unique: true
  end
end
