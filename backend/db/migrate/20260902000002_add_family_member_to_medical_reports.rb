class AddFamilyMemberToMedicalReports < ActiveRecord::Migration[8.0]
  def change
    add_reference :medical_reports, :family_member, type: :uuid, foreign_key: true, null: true
  end
end
