# 📤 Report Sharing with Doctors - Complete Guide

## **Feature Overview**

Users can share medical reports with doctors in **two ways**:

1. **🔗 Public Share Link** (No login required)
2. **👨‍⚕️ Doctor Portal** (With doctor account)

---

## **Architecture Diagram**

```
USER                          SYSTEM                         DOCTOR

┌─────────────┐           ┌───────────────┐           ┌──────────────┐
│ Report Card │ ──────▶   │ Share Modal   │ ──────▶   │ Public Link  │
│ Share BTN   │           │ (UI)          │           │ (No Login)   │
└─────────────┘           └───────────────┘           └──────────────┘
                                │
                                ├─ Option 1: Copy & Send Link
                                │   - WhatsApp
                                │   - Email
                                │   - Manual
                                │
                                └─ Option 2: Share via Email
                                    - Auto-send to doctor email
                                    - Can register later
```

---

## **Two Access Paths**

### **Path 1: Public Share Link** 🔗

```
User clicks "Share" on report card
    ↓
Chooses "Share Link"
    ↓
System generates unique token (abc123xyz...)
    ↓
User copies link or sends via:
   • WhatsApp
   • Email
   • Manual copy
    ↓
Doctor opens link in browser
    ↓
Views report WITHOUT login
    ↓
Can view/download/print
```

**Link Format:**
```
https://healthreport.app/shared-report/abc123xyz
```

**Features:**
- ✅ No login needed
- ✅ Never expires
- ✅ User can revoke anytime
- ✅ View count tracking
- ✅ Last viewed timestamp

---

### **Path 2: Doctor Portal** 👨‍⚕️

```
Doctor registers with professional email
    ↓
User shares report to doctor's email
    ↓
System sends email with link
    ↓
Doctor can:
   • View directly from link (no login)
   • OR login to portal to see all shared reports
    ↓
Doctor portal shows:
   • All shared reports
   • Patient info
   • View history
   • Notes
```

---

## **Database Schema**

### **report_sharings table**

```sql
id                  bigint (primary key)
medical_report_id   uuid (foreign key)
user_id             bigint (who shared)
doctor_id           bigint (if registered doctor)
doctor_email        string (for unregistered)
share_token         string (unique, for public link)
share_type          string ('link' or 'doctor')
message             text (optional message)
view_count          integer (0)
last_viewed_at      datetime
access_granted      boolean (default: true)
created_at          datetime
updated_at          datetime

Indexes:
- share_token (unique)
- [user_id, doctor_id]
- [medical_report_id, doctor_id]
```

---

## **API Endpoints**

### **Share a Report**
```bash
POST /api/v1/reports/:report_id/share

# Share via Link
{
  "share_type": "link",
  "message": "Please review my findings"
}

# Share via Email
{
  "share_type": "doctor",
  "doctor_email": "dr.smith@clinic.com",
  "message": "Optional message"
}

Response:
{
  "success": true,
  "sharing": {
    "id": 1,
    "share_token": "abc123...",
    "share_link": "https://...",
    "created_at": "2026-09-10T10:00:00Z"
  }
}
```

### **Get All Shares for a Report**
```bash
GET /api/v1/reports/:report_id/shares

Response:
{
  "report_id": "uuid-123",
  "sharings": [
    {
      "id": 1,
      "doctor_name": "Dr. Smith",
      "doctor_email": "smith@clinic.com",
      "view_count": 3,
      "last_viewed_at": "2026-09-10T15:30:00Z",
      "access_granted": true
    }
  ],
  "total": 1
}
```

### **Get Reports Shared with Me (as Doctor)**
```bash
GET /api/v1/user/shared-reports

Response:
{
  "total": 5,
  "shared_reports": [
    {
      "id": 1,
      "report": {
        "id": "uuid-123",
        "report_type": "Lab Test",
        "key_findings": ["High glucose", "Normal BP"],
        "analysis_summary": "..."
      },
      "shared_by": {
        "name": "John Doe",
        "email": "john@email.com"
      },
      "message": "Please review",
      "shared_at": "2026-09-10T10:00:00Z"
    }
  ]
}
```

### **View Shared Report**
```bash
GET /api/v1/report-sharings/:id
# or
GET /api/v1/report-sharings/:share_token

Response:
{
  "id": 1,
  "report": { ... },
  "shared_by": { ... },
  "view_count": 5,
  "last_viewed_at": "..."
}
```

### **Revoke Access**
```bash
POST /api/v1/report-sharings/:id/revoke

Response:
{
  "success": true,
  "message": "Access revoked"
}
```

### **My Shares (User's own shares)**
```bash
GET /api/v1/user/my-shares

Response:
{
  "total": 3,
  "my_shares": [
    {
      "id": 1,
      "report_id": "uuid-123",
      "doctor_name": "Dr. Smith",
      "share_type": "link",
      "view_count": 2,
      "access_granted": true,
      "created_at": "2026-09-10T10:00:00Z"
    }
  ]
}
```

---

## **Frontend Components**

### **1. ReportSharingModal.tsx**
```
Features:
├─ Share Type Selector
│  ├─ Link Sharing
│  └─ Email Sharing
├─ Form
│  ├─ Doctor Email (for email sharing)
│  ├─ Optional Message
│  └─ Submit Button
└─ Success State
   ├─ Share Link Display
   ├─ Copy Button
   ├─ Send via WhatsApp
   └─ Send via Email
```

### **2. Report Card Integration**
```tsx
// In ReportCard.tsx
<button onClick={() => setShowSharingModal(true)}>
  📤 Share with Doctor
</button>

<ReportSharingModal
  reportId={report.id}
  reportName={report.file_name}
  token={token}
  onClose={() => setShowSharingModal(false)}
/>
```

### **3. My Shares Dashboard**
```
Features:
├─ List all shared reports
├─ Show doctor names
├─ View count & last viewed
├─ Revoke access button
└─ Delete sharing option
```

---

## **Workflow Examples**

### **Example 1: Share via Link**

```
1. User opens report card
2. Clicks "Share with Doctor"
3. Chooses "Share Link"
4. Copy link or send via WhatsApp/Email
5. Doctor opens link
6. Sees report instantly (no login)
7. Can download/print
8. User can later revoke access if needed
```

### **Example 2: Share via Email**

```
1. User opens report card
2. Clicks "Share with Doctor"
3. Chooses "Via Email"
4. Enters doctor's email: dr.smith@clinic.com
5. Clicks "Share Report"
6. System sends email with link to doctor
7. Doctor receives email with subject:
   "John Doe shared a medical report with you"
8. Doctor clicks link
9. Views report (no login needed)
10. Can also register later to see all reports
```

---

## **Security & Privacy**

### **Public Share Link**
- ✅ Unique token (256-bit)
- ✅ User can revoke anytime
- ✅ View count tracking
- ✅ No sensitive user data exposed
- ✅ One-time email verification (future)

### **Doctor Portal**
- ✅ User authentication required
- ✅ Doctor registration verification
- ✅ Access control (only sees shared reports)
- ✅ Audit trail (views, timestamps)

---

## **Setup Instructions**

### **1. Run Migration**
```bash
cd backend
rails db:migrate
# Creates report_sharings table
```

### **2. Update Report Model**
```ruby
class MedicalReport < ApplicationRecord
  has_many :report_sharings, dependent: :destroy
end
```

### **3. Update Routes**
```ruby
# Already added in config/routes.rb
post 'reports/:report_id/share'
get 'reports/:report_id/shares'
get 'user/shared-reports'
get 'user/my-shares'
post 'report-sharings/:id/revoke'
delete 'report-sharings/:id'
```

### **4. Add Share Button to Report Cards**
```tsx
// In ReportCard.tsx or RecentReportCard.tsx
const [showSharingModal, setShowSharingModal] = useState(false);

<button
  onClick={() => setShowSharingModal(true)}
  className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
>
  📤 Share with Doctor
</button>

<ReportSharingModal
  reportId={report.id}
  reportName={report.file_name}
  token={token}
  onClose={() => setShowSharingModal(false)}
/>
```

---

## **User Flows**

### **Share Report with Doctor**
```
Dashboard
  ↓
Click Report Card
  ↓
Click "Share with Doctor"
  ↓
ReportSharingModal opens
  ↓
Choose Share Type:
  A) Link → Copy → Send via WhatsApp/Email
  B) Email → Enter email → Auto-send
  ↓
Doctor receives link/email
  ↓
Doctor opens link
  ↓
View report (no login)
```

### **Doctor Sees All Shared Reports**
```
Doctor Portal
  ↓
Login with email
  ↓
Dashboard shows:
  • Reports shared with me
  • Patient info
  • Share dates
  • View history
  ↓
Click report
  ↓
View full analysis
```

---

## **Testing**

### **Test Case 1: Share via Link**
```
1. Login as User A
2. Open any report
3. Click "Share with Doctor"
4. Select "Share Link"
5. Copy link
6. Open link in new tab (incognito)
7. Verify report visible without login
8. Check view_count incremented
```

### **Test Case 2: Share via Email**
```
1. Login as User A
2. Open report
3. Click "Share"
4. Select "Via Email"
5. Enter: test@doctor.com
6. Click "Share Report"
7. Check email received (in logs)
8. Open link from email
9. Verify report visible
```

### **Test Case 3: Revoke Access**
```
1. View "My Shares" dashboard
2. Click "Revoke Access"
3. Doctor tries to open link
4. See "Access Revoked" message
```

---

## **Future Enhancements**

- [ ] Doctor ratings & reviews on reports
- [ ] Appointment booking from shared report
- [ ] Doctor notes on shared reports
- [ ] Expiring shares (e.g., 30 days)
- [ ] Password-protected shares
- [ ] Bulk sharing (multiple doctors)
- [ ] Share history & audit trail
- [ ] Integration with doctor's EHR system

---

## **Cost Analysis**

**Total Cost: $0**

- Database: PostgreSQL (included)
- Email: Rails ActionMailer (free)
- No third-party APIs
- No per-request charges

---

## **Next Steps**

1. ✅ Run migration: `rails db:migrate`
2. ✅ Add ReportSharingModal component
3. ✅ Add share button to report cards
4. ✅ Test public link sharing
5. ✅ Test email sharing
6. ✅ Setup "My Shares" dashboard
7. ✅ Create Doctor Portal (optional)

**You now have a complete report sharing system!** 🎉
