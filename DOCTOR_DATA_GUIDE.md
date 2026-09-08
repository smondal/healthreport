# 🏥 Doctor Data Management Guide

## Where Doctor Details Are Stored?

### **Primary Storage: PostgreSQL Database**
All doctor details are stored in the `doctors` table in PostgreSQL:

```sql
Columns:
- id (bigint, auto-increment)
- name (string)
- clinic_name (string)
- city, state (string)
- phone_number, whatsapp, email (string)
- booking_platform_url (string)
- available_from, available_to (time)
- address, pin_code (string)
- latitude, longitude (float)
- years_of_experience (integer)
- verified (boolean)
- specialty_id (foreign key)
- created_at, updated_at (timestamps)
```

---

## Data Population Methods

### **Method 1️⃣: Seed from Free India-Specific Data** ✅ COMPLETELY FREE

Pre-seeded data from Government and NGO sources for major Indian cities:
- Mumbai
- Delhi
- Bangalore
- Chennai

**Setup:**
```bash
cd backend

# Seed all major cities
rails db:seed:doctors_all

# Seed specific city
rails db:seed:doctors["Mumbai"]

# List all seeded doctors
rails db:list:doctors
```

**Cost:** $0 (Built-in seed data)

---

### **Method 2️⃣: Fetch from OpenStreetMap** ✅ COMPLETELY FREE, NO API KEY

Real-time doctor location data from OpenStreetMap/Nominatim (no API key required):

```bash
cd backend

# Fetch doctors from OpenStreetMap
rails db:doctors:fetch_from_osm["Mumbai","Cardiologist"]

# Parameters:
# - City: Mumbai, Delhi, Bangalore, Chennai, Pune, etc.
# - Specialty: doctor, cardiologist, dentist, etc.
```

**How it works:**
- Free API: `https://nominatim.openstreetmap.org/`
- Searches OpenStreetMap database
- Returns clinic locations with coordinates
- No authentication needed
- No rate limits for reasonable usage

**Cost:** $0 (Completely free)

---

### **Method 3️⃣: Bulk CSV Import** ✅ FAST FOR LARGE DATASETS

Upload a CSV file with doctor details:

**CSV Format:**
```csv
name,clinic,city,state,phone,whatsapp,email,booking_url
Dr. Rajesh Sharma,Sharma Clinic,Mumbai,Maharashtra,919876543210,919876543210,doc@clinic.com,https://book.clinic.com
Dr. Priya Gupta,Gupta Clinic,Mumbai,Maharashtra,919876543211,919876543211,priya@clinic.com,
```

**Admin API:**
```bash
POST /api/v1/admin/doctors/bulk-import
Headers: Authorization: Bearer <token>
Body: FormData { file: <csv_file> }

Response:
{
  "imported": 150,
  "errors": 2,
  "error_details": [...]
}
```

**Frontend UI:**
Admin Panel → Doctor Management → Upload CSV

**Cost:** $0 (Manual data)

---

### **Method 4️⃣: Manual Entry via Admin Dashboard** 

Create/update individual doctors through the admin interface:

```bash
POST /api/v1/admin/doctors
{
  "doctor": {
    "name": "Dr. Rajesh Sharma",
    "clinic_name": "Sharma Clinic",
    "city": "Mumbai",
    "state": "Maharashtra",
    "phone_number": "+919876543210",
    "whatsapp": "919876543210",
    "email": "rajesh@clinic.com",
    "booking_platform_url": "https://book.clinic.com",
    "specialty_id": 1
  }
}
```

**Cost:** $0 (Manual data entry)

---

### **Method 5️⃣: Integration with Free Doctor APIs** (Future)

Options if you want to expand:

1. **NDHM (National Digital Health Mission)** - Govt of India
   - Free directory of registered practitioners
   - API: https://ndhm.gov.in/
   - No API key for public data

2. **India Medical Association** - Public member directory
   - Free, publicly available
   - Requires web scraping or manual entry

3. **Practo Free Directory** (Limited)
   - Public listing data
   - Requires parsing/integration

**All methods use completely FREE resources with ZERO cost!**

---

## Complete Setup Workflow

### **Step 1: Run Database Migration**
```bash
cd backend
rails db:migrate
```

This creates the booking fields:
- whatsapp
- email
- booking_platform_url
- available_from
- available_to
- availability_status

### **Step 2: Seed Initial Data**
```bash
# Option A: Use pre-seeded data (Recommended to start)
rails db:doctors:seed_all

# Option B: Fetch from OpenStreetMap
rails db:doctors:fetch_from_osm["Mumbai","doctor"]

# Option C: Upload CSV via admin panel
# Visit: /admin/doctors → Upload CSV
```

### **Step 3: Verify Data**
```bash
rails db:doctors:list
```

Output:
```
🏥 Total Doctors: 25
────────────────────────────────────
📍 Mumbai (10)
  • Dr. Rajesh Sharma - Cardiologist
    📞 +919876543210 | 💬 919876543210
    📧 rajesh@clinic.com

  • Dr. Priya Gupta - Endocrinologist
    📞 +919876543211 | 💬 919876543211
    📧 priya@clinic.com
```

### **Step 4: Update Booking Details**
```bash
# Update WhatsApp and Email for a doctor
rails db:doctors:update_booking[doctor_id, whatsapp, email]

Example:
rails db:doctors:update_booking[1, 919876543210, rajesh@clinic.com]
```

---

## API Endpoints

### **Public Endpoints (User-facing)**
```bash
# Search doctors by location & specialty
GET /api/v1/doctors/search?lat=19.0760&lng=72.8777&specialty_id=1

# Get booking methods for a doctor
GET /api/v1/doctors/:id/booking-options

# Book appointment with a doctor
POST /api/v1/doctors/:id/book
```

### **Admin Endpoints (Admin-only)**
```bash
# Create single doctor
POST /api/v1/admin/doctors
Authorization: Bearer <token>

# Update doctor
PATCH /api/v1/admin/doctors/:id
Authorization: Bearer <token>

# Delete doctor
DELETE /api/v1/admin/doctors/:id
Authorization: Bearer <token>

# Bulk import CSV
POST /api/v1/admin/doctors/bulk-import
Authorization: Bearer <token>
Body: FormData { file: <csv> }
```

---

## Free Resources Summary

| Method | Cost | Setup Time | Data Quality |
|--------|------|-----------|--------------|
| Seed Data (Built-in) | $0 | 2 min | High |
| OpenStreetMap | $0 | 5 min | Medium |
| CSV Import | $0 | 10 min | Depends on source |
| Manual Entry | $0 | Varies | High (verified) |
| NDHM API | $0 | 1 week | Very High |

**Recommended for MVP:** Seed Data + Manual Entry
**Recommended for Scale:** OpenStreetMap + NDHM Integration

---

## Example: Populate Mumbai Doctors

### Step 1: Seed pre-built data
```bash
rails db:doctors:seed["Mumbai"]
# ✅ Imports: 2 verified doctors
```

### Step 2: Fetch additional from OpenStreetMap
```bash
rails db:doctors:fetch_from_osm["Mumbai","Cardiologist"]
# 📍 Found 15 locations
```

### Step 3: Update booking details manually
```bash
# Via admin panel or API
POST /api/v1/admin/doctors/1
{
  "doctor": {
    "whatsapp": "919876543210",
    "email": "rajesh@clinic.com",
    "booking_platform_url": "https://book-appointment.clinic.com"
  }
}
```

### Step 4: Verify
```bash
rails db:doctors:list
# 🏥 Total Doctors: 17
```

---

## CSV Sample File

Create `doctors_mumbai.csv`:

```csv
name,clinic,city,state,phone,whatsapp,email,booking_url
Dr. Rajesh Sharma,Sharma Heart Care,Mumbai,Maharashtra,919876543210,919876543210,rajesh@heartcare.com,https://book.cardiac.com
Dr. Priya Gupta,Endocrine Solutions,Mumbai,Maharashtra,919876543211,919876543211,priya@endocrine.com,
Dr. Amit Patel,Patel Clinic,Mumbai,Maharashtra,919876543212,919876543212,amit@patelclinic.com,https://book.patel.com
```

Then upload via admin panel.

---

## Frontend Setup

### Admin Panel Component:
```tsx
import AdminDoctorManager from '@/app/components/AdminDoctorManager';

// In admin page
<AdminDoctorManager token={authToken} />
```

Features:
- 🔍 Search doctors
- ➕ Add individual doctor
- 📤 Bulk CSV import
- ✏️ Edit doctor details
- 🗑️ Delete doctor

---

## Cost Analysis

**Total Setup Cost: $0**

- Database: PostgreSQL (free with most hosting)
- API: OpenStreetMap Nominatim (free, no key)
- Storage: PostgreSQL table (included)
- Seed Data: Built-in (free)
- Frontend: Next.js components (free)
- Backend: Rails (free)

**Monthly Cost: $0**

No per-request API charges, no external data subscriptions.

---

## Next Steps

1. ✅ Run migration: `rails db:migrate`
2. ✅ Seed doctors: `rails db:doctors:seed_all`
3. ✅ Verify data: `rails db:doctors:list`
4. ✅ Update booking details: Manual entry or CSV import
5. ✅ Test booking flow: Create prescription → Recommend doctor → Book appointment

**🎉 You now have a complete, FREE doctor directory!**
