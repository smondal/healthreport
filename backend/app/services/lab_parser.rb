class LabParser
  HARDCODED_TESTS = {
    'HbA1c' => { unit: '%', ref_min: 4.0, ref_max: 5.6 },
    'Fasting Glucose' => { unit: 'mg/dL', ref_min: 70, ref_max: 100 },
    'Total Cholesterol' => { unit: 'mg/dL', ref_min: 0, ref_max: 200 },
    'HDL Cholesterol' => { unit: 'mg/dL', ref_min: 40, ref_max: 300 },
    'LDL Cholesterol' => { unit: 'mg/dL', ref_min: 0, ref_max: 100 },
    'Triglycerides' => { unit: 'mg/dL', ref_min: 0, ref_max: 150 },
    'TSH' => { unit: 'mIU/L', ref_min: 0.4, ref_max: 4.0 },
    'Hemoglobin' => { unit: 'g/dL', ref_min: 12.0, ref_max: 16.0 },
    'WBC' => { unit: '10^3/uL', ref_min: 4.5, ref_max: 11.0 },
    'Platelets' => { unit: '10^3/uL', ref_min: 150, ref_max: 400 },
    'Creatinine' => { unit: 'mg/dL', ref_min: 0.7, ref_max: 1.3 },
    'Albumin' => { unit: 'g/dL', ref_min: 3.5, ref_max: 5.5 },
    'AST' => { unit: 'U/L', ref_min: 10, ref_max: 40 },
    'ALT' => { unit: 'U/L', ref_min: 7, ref_max: 56 }
  }.freeze

  def self.parse(extracted_text)
    return [] if extracted_text.blank?

    findings = []

    HARDCODED_TESTS.each do |test_name, test_info|
      # Build a flexible regex pattern to find the test name and its value
      # Patterns like "HbA1c: 6.8%", "HbA1c 6.8", "HbA1c: 6.8", etc.
      escaped_name = Regexp.escape(test_name)
      pattern = /#{escaped_name}\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(#{Regexp.escape(test_info[:unit])})?/i

      match = extracted_text.match(pattern)
      next unless match

      numeric_value = match[1].to_f
      reference_min = test_info[:ref_min]
      reference_max = test_info[:ref_max]

      # Determine status based on reference range
      status = if numeric_value >= reference_min && numeric_value <= reference_max
                 'normal'
               else
                 'abnormal'
               end

      findings << {
        test_name: test_name,
        value: numeric_value,
        unit: test_info[:unit],
        reference_min: reference_min,
        reference_max: reference_max,
        status: status,
        source_text: match[0]
      }
    end

    findings
  end
end
