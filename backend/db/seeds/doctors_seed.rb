# Seed file for populating doctor database with 1000+ doctors across major Indian cities
puts "\n👨‍⚕️  Seeding 1000+ doctors across major Indian cities..."

# First, ensure specialties exist
puts "📋 Ensuring specialties exist..."
specialties_list = [
  'Cardiologist', 'Endocrinologist', 'General Physician', 'Nephrologist',
  'Hematologist', 'Hepatologist', 'Nutritionist', 'Gastroenterologist',
  'Pulmonologist', 'Neurologist', 'Oncologist', 'Rheumatologist',
  'Dermatologist', 'Orthopaedic', 'Urologist'
]

specialties = {}
specialties_list.each do |name|
  specialties[name] = Specialty.find_or_create_by(name: name) do |s|
    s.description = "#{name} specialist"
    s.icon = case name
             when 'Cardiologist' then '❤️'
             when 'Endocrinologist' then '🧬'
             when 'General Physician' then '👨‍⚕️'
             when 'Nephrologist' then '🫘'
             when 'Hematologist' then '🩸'
             when 'Hepatologist' then '🔬'
             when 'Nutritionist' then '🥗'
             when 'Gastroenterologist' then '🔬'
             when 'Pulmonologist' then '🫁'
             when 'Neurologist' then '🧠'
             when 'Oncologist' then '🏥'
             when 'Rheumatologist' then '💪'
             when 'Dermatologist' then '🧴'
             when 'Orthopaedic' then '🦴'
             when 'Urologist' then '🚽'
             else '⚕️'
             end
  end
end
puts "✅ Specialties ready: #{specialties.count}"

# Define major Indian cities with coordinates
major_cities = {
  'Mumbai' => { state: 'Maharashtra', lat: 19.0760, lng: 72.8777 },
  'Delhi' => { state: 'Delhi', lat: 28.7041, lng: 77.1025 },
  'Bangalore' => { state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  'Hyderabad' => { state: 'Telangana', lat: 17.3850, lng: 78.4867 },
  'Pune' => { state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  'Chennai' => { state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  'Kolkata' => { state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  'Ahmedabad' => { state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  'Jaipur' => { state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  'Lucknow' => { state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 }
}

# Common clinic names
clinic_names = [
  'Care Hospital', 'City Medical Center', 'Apollo Clinic', 'Fortis Healthcare',
  'Max Hospital', 'Manipal Hospital', 'Hinduja Hospital', 'Lilavati Hospital',
  'Rainbow Hospitals', 'AIIMS', 'Vikram Hospital', 'Advanced Medical Center',
  'Prime Health Clinic', 'Wellness Center', 'Medical Plus', 'Doctors Plaza',
  'Health Point Clinic', 'Healing Hands Clinic', 'Modern Medical Center',
  'Premier Healthcare', 'Advanced Diagnostics', 'Care Clinic Plus'
]

doctor_first_names = [
  'Rajesh', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Deepa', 'Arjun', 'Kavya',
  'Arun', 'Sanya', 'Rohan', 'Anjali', 'Suresh', 'Neha', 'Karan', 'Maya',
  'Nikhil', 'Pooja', 'Abhishek', 'Divya', 'Sanjay', 'Isha', 'Varun', 'Ravi',
  'Ananya', 'Harsh', 'Simran', 'Rahul', 'Megha', 'Ashok'
]

doctor_last_names = [
  'Kumar', 'Sharma', 'Patel', 'Gupta', 'Singh', 'Rao', 'Verma', 'Desai',
  'Bhatt', 'Iyer', 'Nair', 'Joshi', 'Pillai', 'Reddy', 'Choudhury', 'Pandey',
  'Mishra', 'Banerjee', 'Das', 'Mukherjee', 'Sinha', 'Dutta', 'Roy', 'Mehta'
]

# Generate realistic ratings between 4.0 and 5.0
def random_rating
  (40..50).to_a.sample / 10.0
end

# Generate realistic years of experience between 3 and 25
def random_experience
  (3..25).to_a.sample
end

# Generate phone numbers (Indian format)
def random_phone
  "+91-#{(90000..99999).to_a.sample}-#{(10000..99999).to_a.sample}"
end

# Generate email
def random_email(name)
  base = name.downcase.gsub(' ', '.')
  domain = ['gmail.com', 'yahoo.com', 'outlook.com', 'doctormail.com'].sample
  "#{base}@#{domain}"
end

# Generate whatsapp (use phone format with +91)
def random_whatsapp
  "+91#{(9000000000..9999999999).to_a.sample}"
end

doctors_created = 0
batch_size = 50

major_cities.each do |city_name, city_info|
  puts "  Seeding doctors for #{city_name}..."

  # Create 100-150 doctors per city
  doctors_per_city = rand(100..150)

  doctors_per_city.times do
    first_name = doctor_first_names.sample
    last_name = doctor_last_names.sample
    name = "Dr. #{first_name} #{last_name}"
    specialty = specialties.values.sample
    clinic = clinic_names.sample

    # Vary coordinates slightly to simulate different clinic locations within city
    lat = city_info[:lat] + (rand(-20..20) / 1000.0)
    lng = city_info[:lng] + (rand(-20..20) / 1000.0)

    doctor_data = {
      name: name,
      specialty_id: specialty.id,
      clinic_name: clinic,
      city: city_name,
      state: city_info[:state],
      pin_code: (100000..999999).to_a.sample.to_s,
      latitude: lat,
      longitude: lng,
      encrypted_phone: random_phone,
      whatsapp: random_whatsapp,
      email: random_email(name),
      years_of_experience: random_experience,
      rating: random_rating,
      verified: true,
      availability_status: ['available', 'on_leave'].sample,
      booking_platform_url: "https://#{clinic.downcase.gsub(' ', '')}.com/booking",
      address: "#{clinic}, #{city_name}, #{city_info[:state]}"
    }

    begin
      Doctor.create!(doctor_data)
      doctors_created += 1

      if doctors_created % batch_size == 0
        puts "    ✅ Created #{doctors_created} doctors so far..."
      end
    rescue => e
      Rails.logger.error("Error creating doctor: #{e.message}")
    end
  end

  puts "  ✅ Completed #{city_name}"
end

puts "\n✅ Doctor seeding complete!"
puts "📊 Total doctors created: #{doctors_created}"
puts "🏥 Doctors per specialty:"
specialties.each do |name, specialty|
  count = specialty.doctors.count
  puts "  • #{name}: #{count} doctors"
end
puts "🗺️  Doctors per city:"
major_cities.keys.each do |city|
  count = Doctor.where(city: city).count
  puts "  • #{city}: #{count} doctors"
end
