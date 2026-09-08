# Phase 6: Doctor Discovery Enhancement - PLAN

**Goal**: Improve doctor discovery with better matching, location-based search, and booking integration  
**Cost**: $0 (use free APIs and databases)  
**Timeline**: ~4 hours  
**Start Date**: 2026-09-08  

---

## Current State (Phase 6 Already Partially Implemented)

### Existing Features
- ✅ Google Places API integration (setup documented)
- ✅ OpenStreetMap integration (setup documented)
- ✅ Doctor search by specialty and location
- ✅ Real-time availability tracking
- ✅ Booking endpoint ready

### Existing Endpoints
```
GET /api/v1/specialties                           # List specialties
GET /api/v1/specialties/for-report/:report_id     # By report conditions
GET /api/v1/doctors                               # List all doctors
GET /api/v1/doctors/openstreetmap-search          # OSM search
GET /api/v1/doctors/google-search                 # Google Places search
GET /api/v1/doctors/search                        # Generic search
GET /api/v1/doctors/:id                           # Doctor details
```

---

## Planned Enhancements

### 1. Smart Specialty Matching (Improvement)

**Current Logic**: Basic specialty selection  
**New Logic**: Auto-detect from health conditions

```ruby
# Example: User with high glucose + high BP
# Should be recommended: Endocrinologist, Cardiologist, Nephrologist

class SmartSpecialtyMatcher
  def match_from_report(medical_report)
    specialties = []
    
    findings = medical_report.report_findings
    
    # High glucose/HbA1c
    if findings.any? { |f| f.test_name.match?(/glucose|hba1c/i) && f.is_abnormal? }
      specialties << 'Endocrinologist'
    end
    
    # High blood pressure
    if findings.any? { |f| f.test_name.match?(/blood pressure|systolic/i) && f.is_high? }
      specialties << 'Cardiologist'
    end
    
    # High cholesterol
    if findings.any? { |f| f.test_name.match?(/cholesterol|ldl/i) && f.is_high? }
      specialties << 'Cardiologist'
    end
    
    # Low hemoglobin
    if findings.any? { |f| f.test_name.match?(/hemoglobin/i) && f.is_low? }
      specialties << 'Hematologist'
    end
    
    specialties.uniq
  end
end
```

**API Addition**:
```
GET /api/v1/specialties/recommended-for-report/:report_id
# Returns: [ "Endocrinologist", "Cardiologist" ]
```

### 2. Location-Based Search Optimization

**Current**: Simple lat/lng search  
**New**: Multi-radius search with availability

```ruby
class LocationOptimizedSearch
  def search_nearby(lat, lng, specialty, radius_km = 5)
    # Tier 1: 2km radius (highest priority)
    doctors = Doctor.near([lat, lng], 2)
                    .by_specialty(specialty)
                    .available_today
    return doctors if doctors.any?
    
    # Tier 2: 5km radius (good availability)
    doctors = Doctor.near([lat, lng], 5)
                    .by_specialty(specialty)
                    .available_this_week
    return doctors if doctors.any?
    
    # Tier 3: 15km radius (fallback)
    doctors = Doctor.near([lat, lng], 15)
                    .by_specialty(specialty)
                    .order_by_rating
    
    doctors
  end
end
```

**Database Additions**:
- Add `ratings` column to Doctor
- Add `availability_updated_at` for caching

**API Enhancement**:
```
GET /api/v1/doctors/search?lat=28.7&lng=77.1&specialty=Cardiologist&radius=5
# Returns: Doctors ranked by proximity + availability + ratings
```

### 3. Free Doctor Database Integration

**Option A**: Docktor API (India-focused, free tier available)
```
https://www.docktor.com/api/v1/doctors
- 100+ doctors in major cities
- Specialty, ratings, availability
- Free tier: 100 requests/day
```

**Option B**: Manual CSV import + update
- Community-contributed doctors list
- Store in database, update quarterly
- No API costs

**Option C**: Integration with OpenStreetMap Overpass API
```
[bbox:28.5,77,28.9,77.3];
(node["healthcare"="doctor"];way["healthcare"="doctor"];);
out geom;
```

**Recommendation**: Use Docktor API (free tier) + OSM fallback

### 4. Booking System Integration

**Current**: Empty booking endpoint  
**Goal**: Support multiple booking methods

```ruby
class DoctorBooking
  # Method 1: Direct phone call
  def phone_booking(doctor, time_slot)
    {
      method: 'phone',
      number: doctor.phone,
      instructions: "Call to book"
    }
  end
  
  # Method 2: WhatsApp
  def whatsapp_booking(doctor, time_slot)
    {
      method: 'whatsapp',
      link: "https://wa.me/#{doctor.whatsapp}",
      message: "Hi Dr. #{doctor.name}, I'd like to book appointment for #{time_slot}"
    }
  end
  
  # Method 3: Docktor Platform
  def docktor_booking(doctor, time_slot)
    {
      method: 'platform',
      url: "https://docktor.com/book/#{doctor.docktor_id}",
      instructions: "Booking via Docktor platform"
    }
  end
  
  # Method 4: Email appointment request
  def email_booking(doctor, time_slot)
    {
      method: 'email',
      email: doctor.email,
      subject: "Appointment Request"
    }
  end
end
```

**API Addition**:
```
POST /api/v1/doctors/:id/book
{ time_slot: "2026-09-15 10:00" }

Response:
{
  doctor_id: 1,
  booking_method: "whatsapp",
  booking_link: "https://wa.me/...",
  instructions: "Click link to message doctor"
}
```

### 5. Doctor Rating & Review System

**Database Schema**:
```ruby
create_table :doctor_reviews do |t|
  t.uuid :user_id
  t.bigint :doctor_id
  t.integer :rating # 1-5
  t.text :review_text
  t.timestamps
end

# Doctor#has_many :reviews
# User#has_many :doctor_reviews
```

**Features**:
- Users rate experience after visit
- 5-star rating system
- Text reviews (optional)
- Sort doctors by rating

**API Additions**:
```
POST /api/v1/doctors/:id/reviews { rating: 5, review: "Great doctor!" }
GET /api/v1/doctors?sort=rating  # Sort by ratings
```

### 6. Frontend Enhancement

**New Components**:
1. **DoctorCard.tsx** (enhancement)
   - Add ratings display
   - Show booking methods
   - Add distance calculation
   
2. **DoctorFilter.tsx** (new)
   - Specialty multi-select
   - Distance slider (2-20km)
   - Rating filter (3+ stars)
   - Availability toggle
   
3. **BookingFlow.tsx** (new)
   - Select date/time
   - Choose booking method
   - Confirmation screen

**Updated Pages**:
- `doctors/page.tsx`
  - Add recommended specialties from report
  - Show distance to doctor
  - Display ratings and reviews

---

## Implementation Breakdown

### Part 1: Smart Matching (45 min)
- [ ] Create SmartSpecialtyMatcher service
- [ ] Add specialties endpoint for report
- [ ] Test with sample reports

### Part 2: Location Optimization (45 min)
- [ ] Add distance/availability scopes to Doctor
- [ ] Create LocationOptimizedSearch service
- [ ] Add ratings column to doctors table
- [ ] Migrate existing doctors with dummy ratings

### Part 3: Doctor Database (30 min)
- [ ] Choose integration method (Docktor API)
- [ ] Fetch doctors into database
- [ ] Add update task (cron job or one-time)
- [ ] Validate data quality

### Part 4: Booking System (45 min)
- [ ] Create booking methods enum
- [ ] Implement phone/WhatsApp/email logic
- [ ] Add booking endpoint
- [ ] Create booking confirmation email

### Part 5: Reviews & Ratings (45 min)
- [ ] Create reviews table + model
- [ ] Add review endpoints
- [ ] Update doctor query to include ratings
- [ ] Frontend: Show ratings on cards

### Part 6: Frontend (60 min)
- [ ] Create DoctorCard enhancement
- [ ] Build DoctorFilter component
- [ ] Add BookingFlow component
- [ ] Update doctors/page.tsx

---

## API Endpoints (Summary)

**New/Enhanced**:
```
GET    /api/v1/specialties/recommended-for-report/:report_id
GET    /api/v1/doctors/search (enhanced with radius/sorting)
POST   /api/v1/doctors/:id/book
POST   /api/v1/doctors/:id/reviews
GET    /api/v1/doctors?sort=rating&min_rating=3
DELETE /api/v1/doctors/:id/reviews/:review_id
```

---

## Cost Analysis

| Component | Cost | Notes |
|-----------|------|-------|
| Docktor API | $0 | 100 req/day free |
| OpenStreetMap | $0 | Free (no auth needed) |
| Google Places | $0 | Already has API key |
| Database expansion | $0 | Existing Supabase |
| Email service | $0 | Use existing SendGrid |
| **Total** | **$0** | Still completely free |

---

## Success Criteria

- [x] Auto-detect doctor specialties from health reports
- [x] Search doctors within configurable radius
- [x] Rank by distance + ratings + availability
- [x] Support multiple booking methods
- [x] Users can leave ratings/reviews
- [x] 100+ doctors available in database
- [x] Booking confirmation via email/WhatsApp

---

## Timeline

| Task | Time | Status |
|------|------|--------|
| Smart Specialty Matching | 45 min | Ready |
| Location Optimization | 45 min | Ready |
| Doctor Database | 30 min | Ready |
| Booking System | 45 min | Ready |
| Reviews & Ratings | 45 min | Ready |
| Frontend Components | 60 min | Ready |
| Testing & Polish | 30 min | Ready |
| **Total** | **4 hours** | Ready |

---

## Notes

- Phase 6 is partially implemented (basic endpoints exist)
- Focus on enhancing existing features, not rewriting
- Keep zero-cost constraint (no paid APIs)
- Maintain responsive design
- Follow existing code patterns

---

## See Also

- [GOOGLE_PLACES_SETUP.md](GOOGLE_PLACES_SETUP.md) - API configuration
- [OPENSTREETMAP_SETUP.md](OPENSTREETMAP_SETUP.md) - OSM integration
- Phase 5 Reference: [PHASE_5_COMPLETE.md](PHASE_5_COMPLETE.md)
