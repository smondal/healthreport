# Fast seeding method using bulk inserts
puts "\n👨‍⚕️  Fast-seeding 1000+ doctors using bulk operations..."

specialties = Specialty.all.index_by(&:name)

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

clinic_names = [
  'Care Hospital', 'City Medical Center', 'Apollo Clinic', 'Fortis Healthcare',
  'Max Hospital', 'Manipal Hospital', 'Hinduja Hospital', 'Lilavati Hospital',
  'Rainbow Hospitals', 'AIIMS', 'Vikram Hospital', 'Advanced Medical Center',
  'Prime Health Clinic', 'Wellness Center', 'Medical Plus', 'Doctors Plaza'
]

first_names = [
  'Rajesh', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Deepa', 'Arjun', 'Kavya',
  'Arun', 'Sanya', 'Rohan', 'Anjali', 'Suresh', 'Neha', 'Karan', 'Maya'
]

last_names = [
  'Kumar', 'Sharma', 'Patel', 'Gupta', 'Singh', 'Rao', 'Verma', 'Desai',
  'Bhatt', 'Iyer', 'Nair', 'Joshi', 'Pillai', 'Reddy', 'Choudhury', 'Pandey'
]

doctors_created = 0
batch_size = 100
doctors_batch = []

major_cities.each do |city_name, city_info|
  puts "  Generating #{city_name}..."

  doctors_per_city = 100
  specialty_list = specialties.values

  doctors_per_city.times do
    first_name = first_names.sample
    last_name = last_names.sample
    name = "Dr. #{first_name} #{last_name}"
    specialty = specialty_list.sample
    clinic = clinic_names.sample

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
      encrypted_phone: "+91-#{(90000..99999).to_a.sample}-#{(10000..99999).to_a.sample}",
      whatsapp: "+91#{(9000000000..9999999999).to_a.sample}",
      email: "#{first_name.downcase}.#{last_name.downcase}@doctormail.com",
      years_of_experience: rand(3..25),
      rating: (40..50).to_a.sample / 10.0,
      verified: true,
      availability_status: ['available', 'on_leave'].sample,
      booking_platform_url: "https://#{clinic.downcase.gsub(' ', '')}.com/booking",
      address: "#{clinic}, #{city_name}, #{city_info[:state]}",
      created_at: Time.current,
      updated_at: Time.current
    }

    doctors_batch << doctor_data

    if doctors_batch.size >= batch_size
      Doctor.insert_all(doctors_batch)
      doctors_created += doctors_batch.size
      puts "    ✅ Created #{doctors_created} doctors..."
      doctors_batch = []
    end
  end
end

# Insert remaining doctors
if doctors_batch.any?
  Doctor.insert_all(doctors_batch)
  doctors_created += doctors_batch.size
  puts "    ✅ Created #{doctors_created} doctors..."
end

puts "\n✅ Fast seeding complete!"
puts "📊 Total doctors: #{Doctor.count}"
puts "🗺️  Doctors per city:"
major_cities.keys.each do |city|
  count = Doctor.where(city: city).count
  puts "  • #{city}: #{count} doctors"
end
