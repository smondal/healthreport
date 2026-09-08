class DoctorBookingService
  BOOKING_METHODS = {
    phone: 'phone_call',
    whatsapp: 'whatsapp_message',
    email: 'email_request',
    platform: 'online_platform'
  }.freeze

  def initialize(doctor, appointment_datetime, notes = nil)
    @doctor = doctor
    @appointment_datetime = appointment_datetime
    @notes = notes
  end

  # Get available booking methods for a doctor
  def available_methods
    methods = []

    methods << {
      method: 'phone',
      name: 'Call Doctor',
      icon: '📞',
      description: 'Direct phone call to clinic',
      link: phone_link,
      priority: 1
    } if @doctor.phone_number.present?

    methods << {
      method: 'whatsapp',
      name: 'WhatsApp Message',
      icon: '💬',
      description: 'Send appointment request via WhatsApp',
      link: whatsapp_link,
      priority: 2
    } if @doctor.whatsapp.present?

    methods << {
      method: 'email',
      name: 'Email Request',
      icon: '📧',
      description: 'Send appointment request via email',
      link: email_link,
      priority: 3
    } if @doctor.email.present?

    methods << {
      method: 'platform',
      name: 'Online Booking',
      icon: '🌐',
      description: 'Book through online platform',
      link: platform_link,
      priority: 4
    } if @doctor.booking_platform_url.present?

    methods.sort_by { |m| m[:priority] }
  end

  # Get recommended booking method (highest priority available)
  def recommended_method
    available_methods.first
  end

  # Generate booking confirmation
  def generate_booking_confirmation(method)
    case method.to_sym
    when :phone
      generate_phone_booking
    when :whatsapp
      generate_whatsapp_booking
    when :email
      generate_email_booking
    when :platform
      generate_platform_booking
    else
      { error: 'Invalid booking method' }
    end
  end

  private

  def phone_link
    "tel:#{@doctor.phone_number}"
  end

  def phone_booking_text
    "Hi, I'd like to book an appointment with Dr. #{@doctor.name} for #{@appointment_datetime.strftime('%B %d, %Y at %I:%M %p')}. #{@notes}"
  end

  def whatsapp_link
    message = "Hi Dr. #{@doctor.name}, I'd like to book an appointment for #{@appointment_datetime.strftime('%B %d, %Y at %I:%M %p')}."
    message += " #{@notes}" if @notes.present?

    phone = @doctor.whatsapp.gsub(/\D/, '')
    "https://wa.me/#{phone}?text=#{URI.encode_www_form_component(message)}"
  end

  def email_link
    subject = "Appointment Request with Dr. #{@doctor.name}"
    body = "Hello Dr. #{@doctor.name},\n\n"
    body += "I would like to request an appointment on #{@appointment_datetime.strftime('%B %d, %Y at %I:%M %p')}.\n\n"
    body += "Additional notes: #{@notes}\n\n" if @notes.present?
    body += "Thank you,\nLooking forward to your response."

    "mailto:#{@doctor.email}?subject=#{URI.encode_www_form_component(subject)}&body=#{URI.encode_www_form_component(body)}"
  end

  def platform_link
    "#{@doctor.booking_platform_url}?doctor_id=#{@doctor.id}&date=#{@appointment_datetime.strftime('%Y-%m-%d')}&time=#{@appointment_datetime.strftime('%H:%M')}"
  end

  def generate_phone_booking
    {
      method: 'phone',
      title: 'Call the Clinic',
      instructions: "Call Dr. #{@doctor.name}'s clinic at #{@doctor.phone_number}",
      action_link: phone_link,
      suggested_text: phone_booking_text,
      availability_note: 'Note: Availability depends on clinic hours'
    }
  end

  def generate_whatsapp_booking
    {
      method: 'whatsapp',
      title: 'WhatsApp Message',
      instructions: "Send appointment request to Dr. #{@doctor.name} via WhatsApp",
      action_link: whatsapp_link,
      message_preview: "Hi Dr. #{@doctor.name}, I'd like to book an appointment for #{@appointment_datetime.strftime('%B %d, %Y at %I:%M %p')}.",
      availability_note: 'Usually gets response within 24 hours'
    }
  end

  def generate_email_booking
    {
      method: 'email',
      title: 'Email Appointment Request',
      instructions: "Send appointment request to #{@doctor.email}",
      action_link: email_link,
      message_preview: "Subject: Appointment Request with Dr. #{@doctor.name}",
      availability_note: 'Response time may vary, typically 1-2 days'
    }
  end

  def generate_platform_booking
    {
      method: 'platform',
      title: 'Online Platform',
      instructions: "Book appointment directly through #{@doctor.booking_platform_url}",
      action_link: platform_link,
      message_preview: 'Instant confirmation available',
      availability_note: 'Real-time availability shown on platform'
    }
  end
end
