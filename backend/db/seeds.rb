# Clear existing data (respecting foreign key constraints)
puts "🗑️  Clearing existing data..."
HealthRecommendation.destroy_all
DietPlan.destroy_all
ReportAnalysis.destroy_all
ReportFinding.destroy_all
ReportProcessingJob.destroy_all
MedicalReport.destroy_all
ReportTrend.destroy_all
Subscription.destroy_all
FamilyMember.destroy_all
User.destroy_all
Doctor.destroy_all
Specialty.destroy_all
Plan.destroy_all

puts "✅ Data cleared"

# Create pricing plans
puts "\n💰 Creating pricing plans..."
plans = [
  {
    name: 'Free',
    tier: 'free',
    price: 0,
    monthly_analyses: 5,
    description: 'Perfect for trying out our service',
    stripe_price_id: 'price_free_placeholder',
    active: true
  },
  {
    name: 'Starter',
    tier: 'starter',
    price: 4.99,
    monthly_analyses: 50,
    description: 'For regular health monitoring',
    stripe_price_id: 'price_starter_placeholder',
    active: true
  },
  {
    name: 'Pro',
    tier: 'pro',
    price: 9.99,
    monthly_analyses: 999, # Essentially unlimited
    description: 'For power users and clinics',
    stripe_price_id: 'price_pro_placeholder',
    active: true
  }
]

plan_records = plans.map { |p| Plan.create!(p) }
puts "✅ Created #{plan_records.count} pricing plans"

# Create specialties
puts "\n📋 Creating all specialties..."
Specialty.seed_specialties
specialty_records = Specialty.all
puts "✅ Created #{specialty_records.count} specialties"

# Create doctors
puts "\n👨‍⚕️  Creating doctors..."
doctors_data = [
  { name: "Dr. Rajesh Kumar", city: "Mumbai", state: "Maharashtra", specialty_id: specialty_records[0].id, verified: true, rating: 4.8 },
  { name: "Dr. Priya Sharma", city: "Delhi", state: "Delhi", specialty_id: specialty_records[1].id, verified: true, rating: 4.7 },
  { name: "Dr. Amit Patel", city: "Bangalore", state: "Karnataka", specialty_id: specialty_records[2].id, verified: true, rating: 4.9 },
  { name: "Dr. Sneha Gupta", city: "Hyderabad", state: "Telangana", specialty_id: specialty_records[3].id, verified: true, rating: 4.6 },
  { name: "Dr. Vikram Singh", city: "Pune", state: "Maharashtra", specialty_id: specialty_records[4].id, verified: true, rating: 4.5 },
]

doctors_data.each do |doctor_data|
  doctor = Doctor.create!(doctor_data)
  puts "  ✅ Created #{doctor.name} - #{doctor.city}"
end

# Create test users with family members
puts "\n👨‍👩‍👧‍👦 Creating test users with families..."

users_data = [
  {
    name: "Rajesh Sharma",
    email: "rajesh.sharma@email.com",
    password: "Test@123456",
    language_preference: "english",
    family_members: [
      { name: "Rajesh Sharma", relationship: "self", date_of_birth: "1980-05-15", gender: "male", blood_type: "O+", medical_conditions: "Diabetes Type 2, Hypertension" },
      { name: "Priya Sharma", relationship: "spouse", date_of_birth: "1982-08-22", gender: "female", blood_type: "A+", medical_conditions: "Thyroid" },
      { name: "Arjun Sharma", relationship: "child", date_of_birth: "2005-03-10", gender: "male", blood_type: "B+" },
      { name: "Anika Sharma", relationship: "child", date_of_birth: "2008-11-25", gender: "female", blood_type: "O+" },
    ],
  },
  {
    name: "Anita Patel",
    email: "anita.patel@email.com",
    password: "Test@123456",
    language_preference: "hindi",
    family_members: [
      { name: "Anita Patel", relationship: "self", date_of_birth: "1985-01-30", gender: "female", blood_type: "B+", medical_conditions: "PCOS" },
      { name: "Vikram Patel", relationship: "spouse", date_of_birth: "1983-07-12", gender: "male", blood_type: "O+", medical_conditions: "Cholesterol" },
      { name: "Rohan Patel", relationship: "child", date_of_birth: "2010-06-18", gender: "male", blood_type: "AB-" },
    ],
  },
  {
    name: "Suresh Kumar",
    email: "suresh.kumar@email.com",
    password: "Test@123456",
    language_preference: "english",
    family_members: [
      { name: "Suresh Kumar", relationship: "self", date_of_birth: "1975-12-08", gender: "male", blood_type: "AB+", medical_conditions: "Heart disease, Hypertension" },
      { name: "Kavya Kumar", relationship: "spouse", date_of_birth: "1978-04-20", gender: "female", blood_type: "O+", medical_conditions: "Asthma" },
    ],
  },
]

users_data.each do |user_data|
  family_members_data = user_data.delete(:family_members)
  user = User.create!(user_data)

  # Add family members (skip auto-created "self")
  user.family_members.destroy_all
  family_members_data.each do |member_data|
    is_primary = member_data[:relationship] == "self"
    member_data[:is_primary] = is_primary
    member = user.family_members.create!(member_data)
    puts "  ✅ Created: #{member.name} (#{member.relationship})"
  end
  puts "  ✅ User: #{user.name} (#{user.email}) - #{family_members_data.count} members"
end

puts "\n" + "="*70
puts "👤 Creating admin user..."
puts "="*70

admin_user = User.find_or_create_by(email: 'admin@healthreport.com') do |u|
  u.name = 'Admin User'
  u.password = 'Admin@123456'
  u.role = 1  # admin role
end

if admin_user.persisted?
  puts "✅ Admin user created: admin@healthreport.com"
end

puts "\n" + "="*70
puts "📊 SEEDING COMPLETE!"
puts "="*70
puts "\n🔐 Test Login Credentials:"
puts "  👤 User: rajesh.sharma@email.com | Password: Test@123456"
puts "  👤 User: anita.patel@email.com | Password: Test@123456"
puts "  👤 User: suresh.kumar@email.com | Password: Test@123456"
puts "  👨‍💼 Admin: admin@healthreport.com | Password: Admin@123456"
puts "\n✨ Try these features:"
puts "  ✅ Login and visit /family to see family members"
puts "  ✅ Go to /reports/upload to upload a report for a family member"
puts "  ✅ View /reports/trends to see health trends per member"
puts "  ✅ Visit /doctors to find doctors in your city"
puts "\n👨‍👩‍👧‍👦 Family Members Sample:"
puts "  • Rajesh Sharma's family: 4 members (spouse + 2 children)"
puts "  • Anita Patel's family: 3 members (spouse + 1 child)"
puts "  • Suresh Kumar's family: 2 members (spouse only)"
puts "="*70

# Seed medical knowledge base (Phase 3 - FREE from public sources)
puts "\n🏥 Seeding FREE medical knowledge base from public sources..."

# Create trusted medical sources
sources_list = [
  { name: "WHO", url: "https://www.who.int/", trustworthy: true },
  { name: "Indian Health Ministry", url: "https://main.mohfw.gov.in/", trustworthy: true },
  { name: "NIH Open Access", url: "https://www.ncbi.nlm.nih.gov/pmc/", trustworthy: true },
  { name: "Mayo Clinic Public", url: "https://www.mayoclinic.org/", trustworthy: true }
]

sources_list.each do |source_data|
  MedicalSource.find_or_create_by(name: source_data[:name]) do |s|
    s.url = source_data[:url]
    s.trustworthy = source_data[:trustworthy]
  end
end

# Medical knowledge articles - simplified version
medical_articles = [
  # Lab Tests (10 articles)
  { title: "HbA1c Test", category: "test_explanation", content: "HbA1c measures blood glucose over 2-3 months. Normal <5.7%, Prediabetes 5.7-6.4%, Diabetes ≥6.5%.", source: "WHO", verified_by: "WHO Guidelines", tags: ["diabetes", "test"] },
  { title: "Complete Blood Count (CBC)", category: "test_explanation", content: "Measures RBC, WBC, platelets. WBC 4.5-11, Hemoglobin: Men 13.5-17.5, Women 12-15.5 g/dL.", source: "Indian Health Ministry", verified_by: "WHO Standards", tags: ["blood", "test"] },
  { title: "Lipid Profile", category: "test_explanation", content: "Total cholesterol <200, LDL <100, HDL >40 men/>50 women. Measures heart disease risk.", source: "WHO", verified_by: "WHO Guidelines", tags: ["cholesterol", "heart", "test"] },
  { title: "Liver Function Tests", category: "test_explanation", content: "ALT/AST <40, Bilirubin <1.2 mg/dL. Detect liver damage and hepatitis.", source: "NIH Open Access", verified_by: "Medical Standards", tags: ["liver", "test"] },
  { title: "Kidney Function", category: "test_explanation", content: "Creatinine 0.6-1.2, BUN 7-20 mg/dL. Measure kidney health and function.", source: "WHO", verified_by: "WHO Standards", tags: ["kidney", "test"] },
  { title: "Blood Glucose (Fasting)", category: "test_explanation", content: "Normal 70-100, Prediabetes 100-125, Diabetes ≥126 mg/dL after 8-hour fast.", source: "Indian Health Ministry", verified_by: "WHO Guidelines", tags: ["diabetes", "glucose"] },
  { title: "Thyroid TSH", category: "test_explanation", content: "Normal 0.4-4.0 mIU/L. High = hypothyroidism, Low = hyperthyroidism.", source: "Mayo Clinic Public", verified_by: "Endocrine Society", tags: ["thyroid", "hormone"] },
  { title: "Blood Pressure", category: "test_explanation", content: "Normal <120/<80. Elevated 120-129/<80. Stage 1 HTN 130-139/80-89. Stage 2 ≥140/≥90.", source: "WHO", verified_by: "WHO Guidelines", tags: ["hypertension", "cardiovascular"] },
  { title: "Hemoglobin & Hematocrit", category: "test_explanation", content: "Hemoglobin: Men 13.5-17.5, Women 12-15.5 g/dL. Hematocrit: Men 40-54%, Women 36-46%.", source: "Indian Health Ministry", verified_by: "WHO Standards", tags: ["blood", "anemia"] },
  { title: "C-Reactive Protein", category: "test_explanation", content: "Normal <3.0 mg/L. Elevated CRP indicates inflammation, infection, or heart disease risk.", source: "WHO", verified_by: "Medical Research", tags: ["inflammation", "infection"] },

  # Diseases (10 articles)
  { title: "Diabetes Mellitus", category: "disease_education", content: "Type 1: Autoimmune. Type 2: Lifestyle-related (90%). Complications: Heart disease, kidney damage, blindness. Management: Diet, exercise, medications.", source: "WHO", verified_by: "WHO Guidelines", tags: ["diabetes", "chronic"] },
  { title: "Hypertension", category: "disease_education", content: "High blood pressure ≥130/80. Causes: Genetics, salt, obesity, stress. Damages heart, brain, kidneys. Treatment: Medications, lifestyle changes.", source: "Indian Health Ministry", verified_by: "WHO Guidelines", tags: ["hypertension", "cardiovascular"] },
  { title: "Anemia", category: "disease_education", content: "Low hemoglobin (<12 women, <13.5 men). Types: Iron deficiency, B12, folate deficiency. Symptoms: Fatigue, weakness, shortness of breath.", source: "Indian Health Ministry", verified_by: "WHO Guidelines", tags: ["anemia", "blood"] },
  { title: "Thyroid Disorders", category: "disease_education", content: "Hypothyroidism: Low thyroid (fatigue, weight gain). Hyperthyroidism: Excess thyroid (weight loss, anxiety). Iodine deficiency common in India.", source: "Mayo Clinic Public", verified_by: "Endocrine Society", tags: ["thyroid", "endocrine"] },
  { title: "Coronary Artery Disease", category: "disease_education", content: "Plaque in coronary arteries. Risk: Smoking, high cholesterol, HTN, diabetes, obesity. Prevention: Statins, aspirin, lifestyle changes.", source: "WHO", verified_by: "Cardiology Standards", tags: ["heart", "cardiovascular"] },
  { title: "Chronic Kidney Disease", category: "disease_education", content: "Stages 1-5. Causes: Diabetes 35%, HTN 25%. Early asymptomatic. Late: Uremia, need dialysis. GFR measures kidney function.", source: "WHO", verified_by: "WHO Nephrology", tags: ["kidney", "chronic"] },
  { title: "Liver Cirrhosis", category: "disease_education", content: "Fibrosis and liver failure. Causes: Alcohol (India), Hepatitis B/C, fatty liver. Symptoms: Jaundice, ascites. Treatment: Address cause, manage complications.", source: "Indian Health Ministry", verified_by: "WHO Guidelines", tags: ["liver", "chronic"] },
  { title: "Tuberculosis (TB)", category: "disease_education", content: "Kills 1.4M yearly. Mycobacterium tuberculosis. Persistent cough >3 weeks, fever. Treatment: 6-month antibiotics. Preventable by vaccination.", source: "Indian Health Ministry", verified_by: "WHO TB Program", tags: ["TB", "infection"] },
  { title: "Depression & Anxiety", category: "disease_education", content: "Affects 250M globally. Depression: Hopelessness. Anxiety: Fear, worry, panic. Causes: Genetics, stress, trauma. Treatment: Therapy, SSRIs, lifestyle changes.", source: "WHO", verified_by: "WHO Mental Health", tags: ["mental-health", "depression"] },
  { title: "Stroke", category: "disease_education", content: "Ischemic 85% (clot), Hemorrhagic 15% (bleeding). Prevention: BP control, stop smoking. Acute: Thrombolysis within 4.5 hours saves lives.", source: "WHO", verified_by: "Neurology Society", tags: ["stroke", "brain"] },

  # Lifestyle (10 articles)
  { title: "Balanced Diet for Health", category: "lifestyle", content: "WHO: Whole grains 50%, vegetables 25%, protein 12%, fats 13%. Limit: Added sugars <10%, salt <5g. Mediterranean diet reduces heart disease 30%.", source: "WHO", verified_by: "WHO Nutrition", tags: ["nutrition", "prevention"] },
  { title: "Physical Activity Benefits", category: "lifestyle", content: "150 min moderate + 75 min vigorous weekly. Walking 30 min daily reduces heart disease 20%. Improves diabetes control, bone health, mood.", source: "WHO", verified_by: "WHO Guidelines", tags: ["exercise", "prevention"] },
  { title: "Sleep and Health", category: "lifestyle", content: "7-9 hours nightly optimal. <6 or >10 hours increases mortality. Benefits: Immune function, metabolism, mood. Sleep deprivation increases diabetes, obesity risk 30-50%.", source: "NIH Open Access", verified_by: "Sleep Medicine", tags: ["sleep", "health"] },
  { title: "Stress Management", category: "lifestyle", content: "Chronic stress raises cortisol, causes HTN, immune dysfunction. Management: Meditation 10 min daily, yoga, deep breathing. Reduces depression, anxiety, improves health.", source: "WHO", verified_by: "WHO Mental Health", tags: ["stress", "mental-health"] },
  { title: "Smoking Cessation", category: "lifestyle", content: "Causes 8M deaths yearly. Benefits of quitting: 20 min-heart rate drops. 1 year-heart disease risk 50% lower. 10 years-cancer risk halves.", source: "WHO", verified_by: "WHO Tobacco Control", tags: ["smoking", "prevention"] },
  { title: "Alcohol Moderation", category: "lifestyle", content: "Safe limits: Men ≤2, women ≤1 drink/day. Excess: Liver damage, HTN, cancer risk, depression. No safe level in pregnancy.", source: "WHO", verified_by: "WHO Guidelines", tags: ["alcohol", "prevention"] },
  { title: "Hydration Guidelines", category: "lifestyle", content: "Adults: 8-10 glasses daily (2-2.5 liters). More in hot climates, exercise. Avoid sugary drinks. Supports kidney function, digestion, cognition.", source: "WHO", verified_by: "WHO Nutrition", tags: ["hydration", "nutrition"] },
  { title: "Vitamin D and Sunlight", category: "lifestyle", content: "Sun 15-30 min, 3x weekly. Normal Vitamin D: 30-100 ng/mL. Low D: Bone disease, infections, depression. Sources: Fish, eggs, fortified milk.", source: "Mayo Clinic Public", verified_by: "Dermatology", tags: ["vitamin-D", "nutrition"] },
  { title: "Weight Management BMI", category: "lifestyle", content: "BMI: <18.5 underweight, 18.5-24.9 normal, 25-29.9 overweight, ≥30 obese. Healthy loss: 0.5-1 kg/week. Diet 70%, exercise 30%.", source: "WHO", verified_by: "WHO Guidelines", tags: ["weight", "BMI", "prevention"] },
  { title: "Vaccination & Immunity", category: "lifestyle", content: "Prevents 4M deaths yearly. Essential: Childhood vaccines, tetanus, flu, COVID. Elderly: Pneumonia, shingles. Safe and effective, protects vulnerable populations.", source: "WHO", verified_by: "Immunization Programs", tags: ["vaccination", "prevention"] }
]

medical_articles.each do |article_data|
  next if MedicalKnowledge.exists?(title: article_data[:title])

  MedicalKnowledge.create!(
    title: article_data[:title],
    content: article_data[:content],
    category: article_data[:category],
    source: article_data[:source],
    verified_by: article_data[:verified_by],
    tags: article_data[:tags],
    embeddings: nil
  )
end

puts "✅ Seeded #{MedicalKnowledge.count} FREE medical articles from public sources"
puts "   Sources: WHO, Indian Health Ministry, NIH, Mayo Clinic"
puts "   Coverage: #{MedicalKnowledge.group(:category).count.map { |cat, count| "#{count} #{cat}" }.join(', ')}"
puts "💰 Cost: $0 (all public domain content)"


# Seed doctors database (Phase 6 - Doctor Discovery)
puts "\n" + "="*70
puts "🏥 PHASE 6: Doctor Discovery - Seeding 1000+ verified doctors"
puts "="*70
load(Rails.root.join('db/seeds/doctors_seed.rb'))

# Seed foods database
puts "\n" + "="*70
puts "🥗 Phase 5: Diet Guidance - Seeding foods database"
puts "="*70
load(Rails.root.join('db/seeds/foods_seed.rb'))
