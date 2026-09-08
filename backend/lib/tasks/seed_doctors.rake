namespace :doctors do
  desc 'Seed doctor data from free sources (OpenStreetMap + Seed Data)'
  task :seed, [:city] => :environment do |_t, args|
    city = args[:city] || 'Mumbai'

    puts "🏥 Seeding doctors for #{city}..."

    # Get pre-seeded data from free government/NGO sources
    doctors_data = DoctorDataFetcher.seed_doctors_for_city(city)

    if doctors_data.empty?
      puts "❌ No seed data found for #{city}"
      next
    end

    # Create or update doctors
    result = DoctorDataFetcher.create_or_update_doctors(city, doctors_data)

    puts "✅ Imported: #{result[:imported]} doctors"
    puts "❌ Failed: #{result[:failed]} doctors"
    puts "💾 Doctors stored in PostgreSQL database"
  end

  desc 'Seed all major Indian cities'
  task :seed_all => :environment do
    cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai']

    cities.each do |city|
      puts "\n🏥 Seeding #{city}..."
      doctors_data = DoctorDataFetcher.seed_doctors_for_city(city)

      result = DoctorDataFetcher.create_or_update_doctors(city, doctors_data)
      puts "  ✅ Imported: #{result[:imported]}"
    end

    puts "\n🎉 All cities seeded successfully!"
  end

  desc 'Fetch doctors from OpenStreetMap (completely free, no API key)'
  task :fetch_from_osm, [:city, :specialty] => :environment do |_t, args|
    city = args[:city] || 'Mumbai'
    specialty = args[:specialty] || 'doctor'

    puts "🌍 Fetching from OpenStreetMap: #{specialty} in #{city}..."

    doctors_data = DoctorDataFetcher.fetch_from_openstreetmap(city, specialty)

    if doctors_data.empty?
      puts "❌ No results from OpenStreetMap"
      next
    end

    puts "📍 Found #{doctors_data.count} locations"
    doctors_data.each do |doc|
      puts "  - #{doc[:clinic_name]} (#{doc[:city]})"
    end
  end

  desc 'List all seeded doctors'
  task :list => :environment do
    doctors = Doctor.all.includes(:specialty)

    if doctors.empty?
      puts "❌ No doctors found. Run: rake doctors:seed_all"
      next
    end

    puts "\n🏥 Total Doctors: #{doctors.count}"
    puts "-" * 80

    doctors.group_by(&:city).each do |city, city_doctors|
      puts "\n📍 #{city} (#{city_doctors.count})"
      city_doctors.each do |doc|
        puts "  • Dr. #{doc.name} - #{doc.specialty.name}"
        puts "    📞 #{doc.phone_number} | 💬 #{doc.whatsapp || 'N/A'}"
        puts "    📧 #{doc.email || 'N/A'}"
      end
    end
  end

  desc 'Update doctor booking details (manual)'
  task :update_booking, [:doctor_id, :whatsapp, :email] => :environment do |_t, args|
    doctor = Doctor.find(args[:doctor_id])

    doctor.update(
      whatsapp: args[:whatsapp],
      email: args[:email]
    )

    puts "✅ Updated: Dr. #{doctor.name}"
    puts "  📞 WhatsApp: #{doctor.whatsapp}"
    puts "  📧 Email: #{doctor.email}"
  end
end
