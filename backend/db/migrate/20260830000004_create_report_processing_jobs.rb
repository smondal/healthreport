class CreateReportProcessingJobs < ActiveRecord::Migration[8.1]
  def change
    create_table :report_processing_jobs, id: :uuid do |t|
      t.references :report, type: :uuid, null: false, foreign_key: { to_table: :medical_reports }
      t.string :status, default: 'pending', null: false  # 'pending', 'processing', 'completed', 'failed'
      t.text :error_message
      t.integer :retry_count, default: 0, null: false
      t.datetime :last_error_at
      t.datetime :started_at
      t.datetime :completed_at

      t.timestamps
    end

    add_index :report_processing_jobs, :status
  end
end
