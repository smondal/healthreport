# Clear existing data (respecting foreign key constraints)
puts "🗑️  Clearing existing data..."
HealthRecommendation.destroy_all
DietPlan.destroy_all
ReportAnalysis.destroy_all
ReportFinding.destroy_all
ReportProcessingJob.destroy_all
MedicalReport.destroy_all
ReportTrend.destroy_all
FamilyMember.destroy_all
User.destroy_all
Doctor.destroy_all
Specialty.destroy_all

puts "✅ Data cleared"

# Create specialties
puts "\n📋 Creating specialties..."
specialties = [
  { name: "Cardiologist" },
  { name: "Endocrinologist" },
  { name: "Nephrologist" },
  { name: "Neurologist" },
  { name: "Pulmonologist" },
]

specialty_records = specialties.map { |s| Specialty.create!(s) }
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
puts "📊 SEEDING COMPLETE!"
puts "="*70
puts "\n🔐 Test Login Credentials:"
puts "  Email: rajesh.sharma@email.com | Password: Test@123456"
puts "  Email: anita.patel@email.com | Password: Test@123456"
puts "  Email: suresh.kumar@email.com | Password: Test@123456"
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
