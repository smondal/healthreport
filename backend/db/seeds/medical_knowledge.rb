# Medical Knowledge Seeding

puts "🔬 Seeding Medical Knowledge Base..."

# Create trusted sources
who = MedicalSource.create!(
  name: 'WHO Clinical Guidelines',
  url: 'https://www.who.int',
  description: 'World Health Organization - International medical guidelines',
  trustworthy: true
)

indian_health = MedicalSource.create!(
  name: 'Indian Government Health Ministry',
  url: 'https://www.mohfw.gov.in',
  description: 'Ministry of Health and Family Welfare, India',
  trustworthy: true
)

peer_review = MedicalSource.create!(
  name: 'Peer-Reviewed Medical Journals',
  url: 'https://pubmed.ncbi.nlm.nih.gov',
  description: 'PubMed - peer-reviewed medical literature',
  trustworthy: true
)

# Common Tests - Explanations
tests_data = [
  {
    title: 'HbA1c Test (Glycated Hemoglobin)',
    content: 'HbA1c measures average blood glucose levels over 2-3 months. It helps diagnose diabetes and monitor glucose control. Normal range: <5.7%. Prediabetes: 5.7-6.4%. Diabetes: ≥6.5%. This test is essential for diabetes screening and management.',
    tags: %w[diabetes HbA1c glucose screening],
    category: 'test_explanation',
    source: who
  },
  {
    title: 'CBC (Complete Blood Count)',
    content: 'CBC measures red blood cells (RBCs), white blood cells (WBCs), and platelets. RBCs carry oxygen; low counts indicate anemia. WBCs fight infection; abnormal counts suggest immune issues. Platelets help clotting. Results vary by age and sex.',
    tags: %w[CBC blood anemia infection],
    category: 'test_explanation',
    source: who
  },
  {
    title: 'Lipid Profile',
    content: 'Lipid profile measures total cholesterol, LDL ("bad" cholesterol), HDL ("good" cholesterol), and triglycerides. High LDL and triglycerides increase heart disease risk. HDL protects your heart. Recommended: Total <200, LDL <100, HDL >40 (men) or >50 (women).',
    tags: %w[cholesterol lipid heart cardiovascular],
    category: 'test_explanation',
    source: who
  },
  {
    title: 'Blood Pressure',
    content: 'Blood pressure (BP) measures force of blood against artery walls. Systolic (top number) is pressure when heart beats; diastolic (bottom) is pressure at rest. Normal: <120/80. Elevated: 120-129/<80. High BP 1: 130-139/80-89. High BP 2: ≥140/≥90. Hypertension increases heart and kidney disease risk.',
    tags: %w[blood_pressure hypertension heart],
    category: 'test_explanation',
    source: indian_health
  },
  {
    title: 'Thyroid Function Tests (TSH, T3, T4)',
    content: 'TSH triggers thyroid hormone production. TSH imbalance indicates thyroid disease. T4 and T3 are hormones regulating metabolism. Hypothyroidism (low hormones): fatigue, weight gain, cold sensitivity. Hyperthyroidism (high hormones): anxiety, weight loss, heat sensitivity. Normal TSH: 0.4-4.0 mIU/L.',
    tags: %w[thyroid TSH metabolism],
    category: 'test_explanation',
    source: peer_review
  },
  {
    title: 'Kidney Function Tests (Creatinine, BUN)',
    content: 'Creatinine measures kidney waste filtering. High levels indicate kidney damage. Normal: 0.7-1.3 mg/dL. BUN (blood urea nitrogen) also reflects kidney function. These tests assess how well kidneys remove waste from blood. Important for monitoring diabetes, hypertension, and medication safety.',
    tags: %w[kidney creatinine kidney_disease],
    category: 'test_explanation',
    source: who
  }
]

puts "  Creating test explanations..."
tests_data.each do |data|
  MedicalKnowledge.create!(
    title: data[:title],
    content: data[:content],
    category: data[:category],
    tags: data[:tags],
    verified_by: 'WHO',
    version: 1,
    source: data[:source]
  )
end

# Common Conditions - Education
conditions_data = [
  {
    title: 'Understanding Type 2 Diabetes',
    content: 'Type 2 Diabetes occurs when your body cannot use insulin effectively (insulin resistance). Your pancreas produces insulin but cells don\'t respond properly. This leads to high blood glucose. Risk factors: obesity, age >45, family history, sedentary lifestyle. Complications: heart disease, kidney damage, vision loss, neuropathy. Management: diet, exercise, medications like metformin. Early detection through HbA1c testing is crucial for prevention.',
    tags: %w[diabetes type2 glucose lifestyle],
    category: 'disease_education',
    source: indian_health
  },
  {
    title: 'Hypertension (High Blood Pressure)',
    content: 'Hypertension is when blood pressure stays high (≥140/90 mmHg). It often has no symptoms ("silent killer"). Primary causes: genetics, age, salt intake, stress, obesity. Secondary: kidney disease, hormonal disorders. Complications: stroke, heart attack, kidney failure. Management: reduce salt, lose weight, exercise, medications (ACE inhibitors, beta-blockers). Regular monitoring is essential. Lifestyle changes often prevent progression.',
    tags: %w[hypertension heart_disease cardiovascular],
    category: 'disease_education',
    source: who
  },
  {
    title: 'Anemia: Low Red Blood Cell Count',
    content: 'Anemia means insufficient red blood cells to carry oxygen. Symptoms: fatigue, shortness of breath, pale skin, dizziness. Types: iron-deficiency (most common), B12 deficiency, folate deficiency, chronic disease anemia. Causes: poor diet, blood loss, malabsorption, chronic kidney disease. Iron-rich foods: spinach, lentils, red meat. B12: meat, eggs, dairy. Severe anemia requires medical treatment.',
    tags: %w[anemia blood hemoglobin iron],
    category: 'disease_education',
    source: peer_review
  },
  {
    title: 'Hypothyroidism (Underactive Thyroid)',
    content: 'Hypothyroidism: thyroid doesn\'t produce enough hormones. Symptoms: fatigue, weight gain, cold sensitivity, dry skin, depression, slow heart rate. Most common cause: Hashimoto\'s autoimmune disease. Other causes: iodine deficiency, thyroid surgery, radiation. Treatment: Levothyroxine (synthetic T4) medication. Regular TSH monitoring needed to adjust dose. Iodized salt, eggs, fish help but medication is primary treatment.',
    tags: %w[thyroid hypothyroidism metabolism],
    category: 'disease_education',
    source: who
  },
  {
    title: 'Chronic Kidney Disease (CKD)',
    content: 'CKD: progressive loss of kidney function. Stages 1-5 based on glomerular filtration rate (GFR). Causes: diabetes (30%), hypertension (25%), glomerulonephritis, polycystic kidney disease. Early stages often asymptomatic. Symptoms develop in stages 3-5: edema, fatigue, uremia. Management: control diabetes/BP, reduce protein/salt, monitor kidney function. Dialysis/transplant for end-stage renal disease. Early detection prevents progression.',
    tags: %w[kidney CKD kidney_disease],
    category: 'disease_education',
    source: indian_health
  }
]

puts "  Creating condition education..."
conditions_data.each do |data|
  MedicalKnowledge.create!(
    title: data[:title],
    content: data[:content],
    category: data[:category],
    tags: data[:tags],
    verified_by: 'peer-reviewed',
    version: 1,
    source: data[:source]
  )
end

# Lifestyle Guidance
lifestyle_data = [
  {
    title: 'Exercise Benefits for Heart Health',
    content: 'Regular exercise (150 minutes/week moderate activity) reduces heart disease risk by 35-40%. Benefits: lowers blood pressure, improves cholesterol, reduces weight, strengthens heart. Types: aerobic (walking, running, cycling), strength training (weights), flexibility (yoga). Start slowly if sedentary. Consult doctor before intense exercise, especially with existing conditions. Even small increases in activity improve health.',
    tags: %w[exercise heart cardiovascular lifestyle],
    category: 'lifestyle',
    source: who
  },
  {
    title: 'Stress Management and Health',
    content: 'Chronic stress increases cortisol, raising blood pressure, blood sugar, and inflammation. Long-term: increases heart disease, diabetes, mental health issues. Management: meditation (10-20 min daily), deep breathing, yoga, exercise, social connection, adequate sleep. Reduce caffeine and alcohol. Seek professional help for anxiety/depression. Sleep 7-9 hours nightly. Stress management prevents chronic disease progression.',
    tags: %w[stress mental_health lifestyle],
    category: 'lifestyle',
    source: peer_review
  },
  {
    title: 'Sleep and Metabolic Health',
    content: 'Poor sleep (<6 hours) increases diabetes and obesity risk by 2-3x. Sleep regulates appetite hormones, glucose metabolism, immune function. Sleep deprivation: increases hunger, reduces insulin sensitivity, raises cortisol. Recommendations: 7-9 hours nightly, consistent schedule, dark cool bedroom, avoid screens 1 hour before bed. Good sleep improves blood sugar control, weight management, and overall health.',
    tags: %w[sleep metabolism diabetes lifestyle],
    category: 'lifestyle',
    source: who
  }
]

puts "  Creating lifestyle guidance..."
lifestyle_data.each do |data|
  MedicalKnowledge.create!(
    title: data[:title],
    content: data[:content],
    category: data[:category],
    tags: data[:tags],
    verified_by: 'WHO',
    version: 1,
    source: data[:source]
  )
end

# Diet-related articles
diet_data = [
  {
    title: 'Foods for Diabetics',
    content: 'Best foods for diabetes control: non-starchy vegetables (spinach, broccoli), whole grains (oats, brown rice), lean proteins (chicken, fish), legumes (lentils, beans), nuts, low-fat dairy. Avoid: refined carbs, sugary drinks, fried foods, processed meats. Fiber slows glucose absorption. Indian options: bajra, jowar, moong dal, bitter gourd. Consistent meal timing important. Portion control helps maintain healthy weight.',
    tags: %w[diabetes diet nutrition food],
    category: 'diet',
    source: indian_health
  },
  {
    title: 'Heart-Healthy Foods',
    content: 'Mediterranean diet proven to reduce heart disease 30%. Include: olive oil, fish (salmon, sardines - omega-3), nuts (almonds, walnuts), whole grains, vegetables, fruits. Reduce: saturated fats, trans fats, salt, refined carbs. Indian options: mustard oil, fish curries with turmeric, chickpeas, pomegranate. Limit red meat. Cook with herbs instead of salt. Aim for 25g fiber daily. Regular consumption of heart-healthy foods controls blood pressure and cholesterol.',
    tags: %w[heart cardiovascular diet nutrition],
    category: 'diet',
    source: who
  },
  {
    title: 'Indian Foods for Anemia Prevention',
    content: 'Iron-rich Indian foods: spinach (palak), lentils (masoor, moong), chickpeas (chana), ragi (finger millet), jaggery (gur). Red meat, fish, eggs for non-heme iron. Vitamin C enhances absorption: citrus, tomatoes, bell peppers. Avoid tea/coffee with meals (inhibits iron). Combine iron sources: chana with ragi, spinach with lemon. Women need 18mg iron daily, men 8mg. Fortified foods help prevent anemia in vegetarians.',
    tags: %w[anemia iron diet nutrition Indian],
    category: 'diet',
    source: indian_health
  }
]

puts "  Creating diet guidance..."
diet_data.each do |data|
  MedicalKnowledge.create!(
    title: data[:title],
    content: data[:content],
    category: data[:category],
    tags: data[:tags],
    verified_by: 'WHO',
    version: 1,
    source: data[:source]
  )
end

puts "✅ Medical Knowledge Base seeded with #{MedicalKnowledge.count} articles"
