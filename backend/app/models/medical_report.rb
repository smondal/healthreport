class MedicalReport < ApplicationRecord
  belongs_to :user
  belongs_to :family_member, optional: true
  belongs_to :doctor, optional: true
  has_many :report_findings, dependent: :destroy, foreign_key: :report_id
  has_one :report_analysis, dependent: :destroy, foreign_key: :report_id
  has_many :report_processing_jobs, dependent: :destroy, foreign_key: :report_id
  has_many :report_sharings, dependent: :destroy, foreign_key: :medical_report_id

  enum :processing_status, { pending: 0, processing: 1, completed: 2, failed: 3 }
  enum :report_type, { general: 0, lab: 1, imaging: 2 }

  validates :filename, presence: true
  validates :file_key, presence: true
  validates :file_size, presence: true, numericality: { only_integer: true, greater_than: 0 }
  validates :mime_type, presence: true

  # Extract and link doctor from prescription
  def extract_and_link_doctor(text_content)
    return unless report_type == 'general'  # Only for prescriptions

    service = PrescriptionOCRService.new(text_content)
    info = service.extract_doctor_info

    return if info[:doctor_name].blank?

    # Store extracted info
    self.doctor_name = info[:doctor_name]
    self.doctor_phone = info[:doctor_phone]
    self.doctor_clinic = info[:doctor_clinic]
    self.extracted_at = Time.current

    # Try to find or create doctor in database
    doctor = find_or_create_doctor(info)
    self.doctor_id = doctor.id if doctor

    self.save
  end

  private

  def find_or_create_doctor(info)
    return nil if info[:doctor_name].blank?

    # Search by name and phone
    doctor = Doctor.where(name: info[:doctor_name]).first

    # If not found, create new doctor
    unless doctor
      doctor = Doctor.new(
        name: info[:doctor_name],
        clinic_name: info[:doctor_clinic],
        phone_number: info[:doctor_phone],
        verified: false,  # Manual verification needed
        city: 'Unknown',  # Will need to update manually
        state: 'Unknown'
      )

      # Assign a specialty based on context if available
      # For now, default to General Physician
      general_specialty = Specialty.find_by(name: 'General Physician')
      doctor.specialty_id = general_specialty.id if general_specialty

      doctor.save
    end

    doctor
  end
end
