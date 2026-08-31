class TrendsService
  def self.get_test_trends(user_id, test_name, start_date = nil, end_date = nil)
    end_date ||= Date.today
    start_date ||= end_date - 1.year

    reports = MedicalReport.where(user_id: user_id)
                            .where('created_at >= ? AND created_at <= ?', start_date.beginning_of_day, end_date.end_of_day)
                            .order(created_at: :asc)

    findings = ReportFinding.where(report_id: reports.pluck(:id))
                            .where(test_name: test_name)
                            .joins(:medical_report)
                            .order('medical_reports.created_at ASC')

    findings.map do |f|
      {
        date: f.medical_report.created_at.to_date.iso8601,
        value: f.test_value&.to_f,
        unit: f.unit,
        reference_min: f.reference_min&.to_f,
        reference_max: f.reference_max&.to_f,
        report_id: f.report_id,
        status: determine_status(f.test_value&.to_f, f.reference_min&.to_f, f.reference_max&.to_f)
      }
    end
  end

  def self.get_available_tests(user_id)
    reports = MedicalReport.where(user_id: user_id)

    ReportFinding.where(report_id: reports.pluck(:id))
                 .group(:test_name)
                 .select('test_name, COUNT(*) as count, MAX(medical_reports.created_at) as latest_date')
                 .joins(:medical_report)
                 .map do |f|
                   {
                     test_name: f.test_name,
                     count: f.count,
                     latest_date: f.latest_date.to_date.iso8601
                   }
                 end
                 .sort_by { |t| -t[:count] }
  end

  private

  def self.determine_status(value, min, max)
    return 'normal' if value.nil? || min.nil? || max.nil?

    if value < min
      'low'
    elsif value > max
      'high'
    else
      'normal'
    end
  end
end
