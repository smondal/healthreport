class SmartSpecialtyMatcher
  def initialize(medical_report)
    @report = medical_report
  end

  def match_specialties
    specialties = []
    findings = @report.report_findings

    # High glucose/HbA1c
    if findings.any? { |f| f.test_name.match?(/glucose|hba1c|blood sugar/i) && is_abnormal?(f, 'high') }
      specialties << 'Endocrinologist'
    end

    # High blood pressure
    if findings.any? { |f| f.test_name.match?(/blood pressure|systolic|diastolic|bp/i) && is_abnormal?(f, 'high') }
      specialties << 'Cardiologist'
    end

    # High cholesterol
    if findings.any? { |f| f.test_name.match?(/cholesterol|ldl|triglycerides/i) && is_abnormal?(f, 'high') }
      specialties << 'Cardiologist'
    end

    # Low hemoglobin/anemia
    if findings.any? { |f| f.test_name.match?(/hemoglobin|hb|rbc/i) && is_abnormal?(f, 'low') }
      specialties << 'Hematologist'
    end

    # Kidney function issues
    if findings.any? { |f| f.test_name.match?(/creatinine|bun|kidney|renal/i) && is_abnormal?(f, 'high') }
      specialties << 'Nephrologist'
    end

    # Liver function issues
    if findings.any? { |f| f.test_name.match?(/sgot|sgpt|bilirubin|liver|ast|alt/i) && is_abnormal?(f, 'high') }
      specialties << 'Hepatologist'
    end

    # Thyroid issues
    if findings.any? { |f| f.test_name.match?(/tsh|thyroid|t3|t4/i) && is_abnormal?(f, 'any') }
      specialties << 'Endocrinologist'
    end

    # Vitamin deficiencies
    if findings.any? { |f| f.test_name.match?(/vitamin|b12|folate|iron/i) && is_abnormal?(f, 'low') }
      specialties << 'Nutritionist'
    end

    # Return unique specialties sorted by common matching (Cardiologist and Endocrinologist first)
    specialties.uniq.sort_by { |s| [s == 'Cardiologist' ? 0 : s == 'Endocrinologist' ? 1 : 2, s] }
  end

  private

  def is_abnormal?(finding, direction)
    return false if finding.value.blank? || finding.reference_min.blank? || finding.reference_max.blank?

    value = finding.value.to_f
    min = finding.reference_min.to_f
    max = finding.reference_max.to_f

    case direction
    when 'high'
      value > max
    when 'low'
      value < min
    when 'any'
      value < min || value > max
    else
      false
    end
  end
end
