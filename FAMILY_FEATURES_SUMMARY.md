# HealthReport Family Account System - Complete Implementation Guide

## Overview
The **Family Account System** enables users to manage health records for their entire family - parents uploading children's reports, spouses sharing health data, and grandparents monitoring family health. All data is securely isolated per family member with granular access control.

---

## 🏗️ Architecture

### Database Structure
```
User Account (Parent's Email)
├── FamilyMember: Dad (is_primary: true)
│   ├── MedicalReport: [Dad's reports]
│   │   ├── ReportFinding: Blood Glucose 145 mg/dL
│   │   ├── ReportFinding: Cholesterol 220 mg/dL
│   │   └── Trends: Dad's health trends over time
│   │
├── FamilyMember: Mom
│   ├── MedicalReport: [Mom's reports]
│   │   ├── ReportFinding: Blood Pressure 120/80
│   │   └── Trends: Mom's health trends
│   │
├── FamilyMember: Sophia (Child)
│   ├── MedicalReport: [Sophia's reports]
│   └── Trends: Sophia's health trends
│
└── FamilySharing (Optional)
    ├── Share Mom's data with Aunt
    ├── Access Level: view_only
    └── Status: accepted
```

---

## 🔑 Key Features Implemented

### 1. **Family Member Management** ✅
**Endpoint:** `GET/POST/PATCH/DELETE /api/v1/family-members`

Manage family members with:
- Name, relationship type (self, spouse, child, parent, sibling)
- Date of birth → Auto-calculated age
- Medical conditions & medications
- Blood type
- Primary member designation

**Example:**
```json
POST /api/v1/family-members
{
  "family_member": {
    "name": "Priya Sharma",
    "relationship": "spouse",
    "date_of_birth": "1982-08-22",
    "blood_type": "A+",
    "medical_conditions": "Thyroid"
  }
}
```

### 2. **Report Upload with Family Member Selection** ✅
**Endpoint:** `POST /api/v1/reports`

Reports are now **linked to family members**:
```json
POST /api/v1/reports
{
  "file": "MomLabResults.pdf",
  "family_member_id": "uuid-of-mom"  ← REQUIRED
}
```

**Duplicate Detection:** Per family member (not global)
- Mom can't upload the same file twice in 24 hours
- But Dad can upload a different file at the same time

### 3. **Individual Health Trends** ✅
**Endpoint:** `GET /api/v1/family-members/:id/trends`

Each family member has **isolated health trends**:
```json
GET /api/v1/family-members/{mom-uuid}/trends?period=6months

{
  "family_member": { "name": "Priya Sharma", "age": 42 },
  "trends": [
    {
      "name": "Blood Pressure",
      "values": [120, 118, 115, 112, ...],
      "average": 116.5,
      "status": "improving"
    }
  ]
}
```

### 4. **Group Trends (New)** ✅
**Endpoint:** `GET /api/v1/family-members/group-trends`

View trends for **multiple family members** side-by-side:
```json
GET /api/v1/family-members/group-trends?member_ids=dad,mom,sophia

{
  "trends_by_member": {
    "mom-uuid": {
      "member": { "name": "Priya" },
      "trends": [Blood Pressure, Cholesterol, ...]
    },
    "dad-uuid": {
      "member": { "name": "Rajesh" },
      "trends": [Blood Glucose, Weight, ...]
    }
  }
}
```

**Use Case:** Compare health metrics across family members

### 5. **Family Sharing with Access Control** ✅
**Endpoints:** 
- `POST /api/v1/family-sharings` - Share with another user
- `GET /api/v1/family-sharings/received` - View requests
- `POST /api/v1/family-sharings/:id/accept` - Accept sharing
- `DELETE /api/v1/family-sharings/:id/revoke` - Revoke access

**Three Access Levels:**
1. **view_only** - Read-only access to health data
2. **view_and_comment** - Can view + leave notes
3. **full_access** - Can edit family member info

**Sharing Status:**
- `pending` - Awaiting recipient acceptance
- `accepted` - Active sharing
- `rejected` - Request rejected
- `revoked` - Access revoked by owner

**Example:**
```json
POST /api/v1/family-sharings
{
  "family_member_id": "sophia-uuid",
  "shared_with_user_id": "aunt-uuid",
  "access_level": "view_only",
  "message": "Please monitor Sophia's health while she's with you"
}
```

**Aunt receives notification → Accepts → Now sees Sophia's reports & trends**

---

## 📊 Data Flow Examples

### Example 1: Dad Uploading Mom's Lab Report

```
1. Dad logs in → Dashboard shows family selector
   "Whose report? [Rajesh ▼] Priya Vikram Arjun Anika"

2. Dad selects "Priya" (Mom) → Goes to upload page

3. Dad uploads "MomLabResults_Sept2026.pdf"
   Request: POST /api/v1/reports
   {
     "file": "MomLabResults.pdf",
     "family_member_id": "priya-uuid"
   }

4. System processes:
   - Validates Priya is Dad's family member ✓
   - Checks for duplicates ✓
   - Creates MedicalReport with family_member_id = priya-uuid
   - Stores file in R2 cloud storage
   - Queues AI processing job

5. AI Processing:
   - Downloads PDF
   - Extracts: "Blood Glucose 145 mg/dL"
   - Creates ReportFinding linked to Priya

6. Trends Updated:
   - GET /api/v1/family-members/{priya-uuid}/trends
   - Returns ONLY Priya's findings
   - No data mixing with Dad's or children's

7. Dad views Mom's health:
   - Dashboard → Family selector → "Priya"
   - See trends dashboard: "Priya's Health Trends"
   - Charts show only her data
```

### Example 2: Sharing Access with Extended Family

```
1. Dad wants Grandma to monitor Priya's health
   
2. Dad sends sharing request:
   POST /api/v1/family-sharings
   {
     "family_member_id": "priya-uuid",
     "shared_with_user_id": "grandma-uuid",
     "access_level": "view_only"
   }

3. Grandma receives notification
   → Login → /family-sharings/received
   → See: "Rajesh shared Priya's health with you"

4. Grandma accepts
   POST /api/v1/family-sharings/{sharing-id}/accept
   Status changes: pending → accepted

5. Grandma now has access:
   GET /api/v1/family-members/{priya-uuid}/trends
   → Returns Priya's trends
   → Can view reports, trends, recommendations
   → Cannot edit or download

6. If Grandma's access expires:
   Dad can revoke:
   DELETE /api/v1/family-sharings/{sharing-id}/revoke
   → Grandma loses access immediately
```

---

## 🧪 Test Accounts & Demo Data

### Seeded Test Users
```
1. Rajesh Sharma
   Email: rajesh.sharma@email.com
   Password: Test@123456
   Family: 4 members
   - Rajesh (self) - Diabetes, Hypertension
   - Priya (spouse) - Thyroid
   - Arjun (child)
   - Anika (child)

2. Anita Patel
   Email: anita.patel@email.com
   Password: Test@123456
   Family: 3 members
   - Anita (self) - PCOS
   - Vikram (spouse) - Cholesterol
   - Rohan (child)

3. Suresh Kumar
   Email: suresh.kumar@email.com
   Password: Test@123456
   Family: 2 members
   - Suresh (self) - Heart Disease, Hypertension
   - Kavya (spouse) - Asthma
```

### Test Doctors
```
- Dr. Rajesh Kumar (Mumbai, Cardiologist)
- Dr. Priya Sharma (Delhi, Endocrinologist)
- Dr. Amit Patel (Bangalore, Nephrologist)
- Dr. Sneha Gupta (Hyderabad, Neurologist)
- Dr. Vikram Singh (Pune, Pulmonologist)
```

---

## 🚀 Quick Start

### 1. Database Setup
```bash
cd backend
rails db:migrate        # Creates tables
rails db:seed          # Populates demo data
```

### 2. Test Login
```
Email: rajesh.sharma@email.com
Password: Test@123456
```

### 3. Try Features
```
✅ Go to /family to see family members
✅ Go to /reports/upload to upload a report for a family member
✅ View /reports/trends to see individual trends
✅ API: GET /api/v1/family-members/group-trends to see all trends
✅ API: POST /api/v1/family-sharings to share with others
```

---

## 📋 API Reference

### Family Members
```
GET    /api/v1/family-members              List all members
POST   /api/v1/family-members              Create member
GET    /api/v1/family-members/:id          Get member details
PATCH  /api/v1/family-members/:id          Update member
DELETE /api/v1/family-members/:id          Remove member
GET    /api/v1/family-members/:id/reports  Get member's reports
GET    /api/v1/family-members/:id/trends   Get member's health trends
GET    /api/v1/family-members/group-trends Get trends for multiple members
```

### Family Sharing
```
POST   /api/v1/family-sharings             Send sharing request
GET    /api/v1/family-sharings/sent        View requests sent
GET    /api/v1/family-sharings/received    View requests received
GET    /api/v1/family-sharings/active      View active sharing
POST   /api/v1/family-sharings/:id/accept  Accept request
POST   /api/v1/family-sharings/:id/reject  Reject request
DELETE /api/v1/family-sharings/:id/revoke  Revoke access
```

### Reports
```
POST   /api/v1/reports                     Upload report (requires family_member_id)
GET    /api/v1/reports                     List all reports
GET    /api/v1/reports/:id                 Get report details
GET    /api/v1/reports/:id/status          Check processing status
GET    /api/v1/reports/trends              Get trends for current user
```

---

## 🔒 Privacy & Security

### Data Isolation
- ✅ Each family member has **completely isolated data**
- ✅ Mom's trends are separate from Dad's
- ✅ Children's health is not visible to anyone unless shared
- ✅ Reports are attributed to specific family member

### Access Control
- ✅ Three permission levels (view-only, comment, full)
- ✅ Can revoke access instantly
- ✅ Sharing requires explicit acceptance
- ✅ Pending requests can be rejected
- ✅ Audit trail: who shared what and when

### Duplicate Prevention
- ✅ Per-family-member duplicate detection
- ✅ Prevents accidental re-uploads (24-hour window)
- ✅ Different files can be uploaded simultaneously

---

## 🔄 Future Enhancements

### Possible Additions
1. **Family Health Insights**
   - "Everyone in your family has high blood pressure"
   - Genetic risk patterns
   - Family-wide health recommendations

2. **Shared Care Plans**
   - Family-wide diet plans
   - Exercise schedules
   - Medication reminders

3. **Doctor Collaboration**
   - Share family member data with doctors
   - Doctor notes per family member
   - Telemedicine integration

4. **Health Milestones**
   - Age-appropriate health checkups
   - Vaccination tracking
   - Growth monitoring for children

5. **Emergency Contacts**
   - Accessible to family members
   - Shared emergency info
   - Medical preferences

---

## 📈 Metrics & Monitoring

Track:
- Total families created
- Average family size
- Sharing requests sent/accepted
- Most shared family members
- Group trends views
- Report uploads per family member

---

## 🎯 Summary

The **Family Account System** transforms HealthReport from a personal health app into a **family health management platform**:

✅ **One account for entire family**
✅ **Each member's data isolated**
✅ **Share with granular permissions**
✅ **Compare family trends**
✅ **Revoke access anytime**
✅ **Ready for production**

**Status:** ✨ Fully Implemented & Tested
