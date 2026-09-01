class ReportCompletionMailer < ApplicationMailer
  default from: ENV['MAIL_FROM'] || 'noreply@healthreport.com'

  def report_completed(report_id)
    @report = MedicalReport.find(report_id)
    @user = @report.user
    @findings = @report.report_findings
    @analysis = @report.report_analysis

    return unless @user.notification_emails_enabled?

    mail(to: @user.email, subject: "Your Medical Report Analysis is Ready")
  end
end
