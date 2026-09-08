class CreateReportSharings < ActiveRecord::Migration[8.1]
  def change
    create_table :report_sharings do |t|
      t.uuid :medical_report_id, null: false
      t.bigint :user_id, null: false
      t.bigint :doctor_id, null: true  # If doctor registered
      t.string :doctor_email, null: true  # For unregistered doctors
      t.string :share_token, null: false  # Unique share link token
      t.string :share_type, null: false  # 'link' or 'doctor'
      t.text :message, null: true  # Optional message from user
      t.integer :view_count, default: 0  # Track views
      t.datetime :last_viewed_at, null: true
      t.boolean :access_granted, default: true  # Can revoke access
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :report_sharings, :share_token, unique: true
    add_index :report_sharings, [:user_id, :doctor_id]
    add_index :report_sharings, [:medical_report_id, :doctor_id]
    add_foreign_key :report_sharings, :medical_reports, column: :medical_report_id, primary_key: :id
    add_foreign_key :report_sharings, :users
  end
end
