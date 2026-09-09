class AddSkipAiAnalysisToMedicalReports < ActiveRecord::Migration[8.1]
  def change
    add_column :medical_reports, :skip_ai_analysis, :boolean, default: false
    add_index :medical_reports, :skip_ai_analysis
  end
end
