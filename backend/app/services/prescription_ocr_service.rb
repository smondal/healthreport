class PrescriptionOCRService
  def initialize(text_content)
    @text = text_content.to_s.downcase
  end

  def extract_doctor_info
    {
      doctor_name: extract_doctor_name,
      doctor_phone: extract_phone,
      doctor_clinic: extract_clinic_name,
      qualifications: extract_qualifications,
      address: extract_address
    }
  end

  private

  def extract_doctor_name
    # Look for common doctor title patterns
    patterns = [
      /dr\.?\s+([a-z\s\.]+?)(?:\(|,|phone|address|clinic|℃|℉|°|\n|$)/i,
      /doctor\s+([a-z\s\.]+?)(?:\(|,|phone|address|clinic|℃|℉|°|\n|$)/i,
      /^([a-z\s\.]+?)\s+(?:md|mbbs|bds|ayurveda|homeopathy)/i
    ]

    patterns.each do |pattern|
      match = @text.match(pattern)
      return clean_name(match[1]) if match
    end

    nil
  end

  def extract_phone
    # Look for phone numbers (10 digits, with optional country code)
    patterns = [
      /(?:\+91[-.\s]?|0)?[789]\d{9}/,
      /phone\s*[:=]?\s*(\+?91[-.\s]?\d{10})/i,
      /mobile\s*[:=]?\s*(\+?91[-.\s]?\d{10})/i,
      /contact\s*[:=]?\s*(\+?91[-.\s]?\d{10})/i
    ]

    patterns.each do |pattern|
      match = @text.match(pattern)
      return normalize_phone(match[0] || match[1]) if match
    end

    nil
  end

  def extract_clinic_name
    # Look for clinic/hospital names
    patterns = [
      /clinic\s*[:=]?\s*([a-z0-9\s&\-\.]+?)(?:\n|phone|address|$)/i,
      /hospital\s*[:=]?\s*([a-z0-9\s&\-\.]+?)(?:\n|phone|address|$)/i,
      /nursing\s+home\s*[:=]?\s*([a-z0-9\s&\-\.]+?)(?:\n|phone|address|$)/i,
      /centre\s*[:=]?\s*([a-z0-9\s&\-\.]+?)(?:\n|phone|address|$)/i
    ]

    patterns.each do |pattern|
      match = @text.match(pattern)
      return clean_text(match[1]) if match
    end

    nil
  end

  def extract_qualifications
    # Look for medical qualifications
    qualifications = []

    quals = ['mbbs', 'md', 'ms', 'bds', 'ayurveda', 'homeopathy', 'dip', 'dnb', 'pg']
    quals.each do |qual|
      qualifications << qual.upcase if @text.include?(qual)
    end

    qualifications
  end

  def extract_address
    # Look for address (complex pattern)
    patterns = [
      /address\s*[:=]?\s*([a-z0-9\s,\-\.]+?)(?:\n\n|phone|email|contact|$)/i,
      /location\s*[:=]?\s*([a-z0-9\s,\-\.]+?)(?:\n\n|phone|email|contact|$)/i
    ]

    patterns.each do |pattern|
      match = @text.match(pattern)
      return clean_text(match[1]) if match
    end

    nil
  end

  def clean_name(name)
    name.strip
      .gsub(/\s+/, ' ')
      .gsub(/[^a-z\s\.]/, '')
      .strip
      .titleize
  end

  def clean_text(text)
    text.strip
      .gsub(/\s+/, ' ')
      .strip
  end

  def normalize_phone(phone)
    # Remove all non-digits, keep only last 10 digits
    digits = phone.gsub(/\D/, '')
    return nil if digits.length < 10

    digits[-10..-1]
  end
end
