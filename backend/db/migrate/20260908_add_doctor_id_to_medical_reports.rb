class AddDoctorIdToMedicalReports < ActiveRecord::Migration[8.1]
  def change
    add_column :medical_reports, :doctor_id, :bigint, null: true
    add_column :medical_reports, :doctor_name, :string
    add_column :medical_reports, :doctor_phone, :string
    add_column :medical_reports, :doctor_clinic, :string
    add_column :medical_reports, :extracted_at, :datetime

    add_index :medical_reports, :doctor_id
  end
end
