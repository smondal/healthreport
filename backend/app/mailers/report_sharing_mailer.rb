class ReportSharingMailer < ApplicationMailer
  default from: 'noreply@healthreport.app'

  def share_report_email(sharing)
    @sharing = sharing
    @report = sharing.medical_report
    @user = sharing.user
    @doctor_email = sharing.doctor_email
    @share_link = sharing.share_link

    mail(
      to: @doctor_email,
      subject: "Dr. #{@user.name} shared a medical report with you"
    )
  end
end
