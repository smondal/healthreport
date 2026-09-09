class FixReportTypeColumnType < ActiveRecord::Migration[8.1]
  def up
    # Create the new integer column
    add_column :medical_reports, :report_type_int, :integer, default: 0

    # Migrate data from string to integer
    execute <<-SQL
      UPDATE medical_reports
      SET report_type_int = CASE
        WHEN report_type = 'lab' THEN 1
        WHEN report_type = 'imaging' THEN 2
        ELSE 0
      END
    SQL

    # Remove the old string column
    remove_column :medical_reports, :report_type

    # Rename the new column to report_type
    rename_column :medical_reports, :report_type_int, :report_type
  end

  def down
    # Reverse: create string column, migrate back, drop integer column
    add_column :medical_reports, :report_type_str, :string, default: 'general'

    execute <<-SQL
      UPDATE medical_reports
      SET report_type_str = CASE
        WHEN report_type = 1 THEN 'lab'
        WHEN report_type = 2 THEN 'imaging'
        ELSE 'general'
      END
    SQL

    remove_column :medical_reports, :report_type

    rename_column :medical_reports, :report_type_str, :report_type
  end
end
