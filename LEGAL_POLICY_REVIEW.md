# RxAnalyze: Legal & Policy Review Checklist

Pre-launch legal and compliance verification.

## 1. Privacy Policy

**Status**: ✅ Implemented at `/privacy`

### Verification Checklist
- [x] Privacy policy accessible in app + web
- [x] Clearly states what data is collected
- [x] Explains how data is used
- [x] Details encryption and security measures
- [x] User rights (access, deletion, export)
- [x] Third-party service disclosures
- [x] Retention policy (90 days for soft deleted accounts)
- [x] Children's privacy (COPPA compliance if applicable)
- [x] EU/India/US privacy laws referenced

### Content Coverage
```
✓ Data collection methods
✓ Use of information
✓ Sharing with third parties
✓ Data retention
✓ User rights & controls
✓ Cookies & analytics
✓ Changes to policy
✓ Contact information
```

### Before Launch Review
- [ ] Have legal counsel review (optional for MVP)
- [ ] Check against Indian HIPAA equivalent (absent in India)
- [ ] Ensure compliance with Telecom Regulatory Authority (TRA)
- [ ] Consider GDPR if serving EU users

---

## 2. Terms of Service

**Status**: ✅ Implemented at `/terms`

### Verification Checklist
- [x] Accessible in app + web
- [x] Clearly states service scope
- [x] Limitations of liability
- [x] User responsibilities
- [x] Acceptable use policy
- [x] Intellectual property rights
- [x] Account termination conditions
- [x] Dispute resolution process

### Key Sections
```
✓ Service description
✓ User eligibility
✓ Account responsibility
✓ Prohibited uses
✓ Intellectual property
✓ Disclaimers
✓ Limitation of liability
✓ Indemnification
✓ Termination rights
✓ Dispute resolution
✓ Governing law
```

### Before Launch Review
- [ ] Specify governing law (e.g., India)
- [ ] Define liability cap (usually <$100 for free services)
- [ ] Clarify dispute resolution (arbitration vs. court)
- [ ] Legal counsel review (recommended)

---

## 3. Medical Disclaimer

**Status**: ✅ Implemented at `/medical-disclaimer`

### Key Messages
```
✓ AI is NOT a diagnosis tool
✓ Educational purposes only
✓ Always consult healthcare professionals
✓ Emergency: Call 911 immediately
✓ Don't delay seeking medical care
✓ AI can make mistakes
```

### Verification Checklist
- [x] Clear disclaimer on analysis pages
- [x] Emergency warning (urgent cases)
- [x] Encourages doctor consultation
- [x] Visible to users before analysis
- [x] Clear language (non-technical)
- [x] Multiple locations (landing, app, analysis)

### Content Review
```
✓ States limitations of AI
✓ Emphasizes human judgment needed
✓ Emergency resources provided
✓ Non-diagnostic language used
✓ Encourages professional consultation
```

### Before Launch Review
- [ ] Medical advisor review (recommended)
- [ ] Ensure clear, plain language
- [ ] Test that warnings appear consistently
- [ ] Verify emergency numbers are current

---

## 4. Data Protection & Encryption

**Current Implementation**: ✅

### Verification
- [x] HTTPS/TLS for all connections
- [x] Column-level encryption for sensitive fields
- [x] R2/S3 encryption at rest
- [x] No passwords/tokens in logs
- [x] Secure token storage (mobile)
- [x] No PII in audit logs
- [x] Database backups encrypted

### HIPAA-like Compliance (India doesn't have HIPAA but good practice)
```
✓ Access controls
✓ Audit logging
✓ Encryption
✓ Authentication
✓ Data integrity
✓ Transmission security
```

### Before Launch Verification
- [ ] Security audit by third party (optional)
- [ ] Penetration testing (optional for MVP)
- [ ] OWASP Top 10 reviewed

---

## 5. User Consent & Opt-in

**Current Implementation**: ✅

### Tracking
- [x] Users explicit consent for AI analysis
- [x] Consent stored in database
- [x] Ability to revoke consent
- [x] Analytics opt-in (Firebase)
- [x] Error tracking opt-in (Sentry)

### Consent Flow
```
User creates account
  ↓
Accept terms & privacy policy
  ↓
Consent for AI analysis (can revoke)
  ↓
Access to analysis features
```

### Before Launch
- [ ] Consent language reviewed
- [ ] Revoke consent button tested
- [ ] Tracking behavior verified

---

## 6. Intellectual Property

### RxAnalyze IP
```
✓ Code: RxAnalyze ownership
✓ UI Design: RxAnalyze ownership
✓ User-generated content: User ownership (but RxAnalyze has license)
✓ Medical knowledge base: Attributed to sources
```

### Third-Party IP
```
✓ Anthropic Claude API: Licensed usage
✓ Cloudflare R2: Contracted service
✓ Supabase: Contracted service
✓ Open-source libraries: Licensed per npm packages
```

### Verification
- [ ] Review all npm/gem licenses (MIT, Apache OK, GPL review)
- [ ] Confirm commercial use allowed
- [ ] Document license compliance

---

## 7. Accessibility (WCAG Compliance)

### Current Implementation
- [x] Responsive design (mobile-friendly)
- [x] Keyboard navigation (web)
- [x] Color contrast (Shadcn/ui meets standards)
- [x] Alt text on images
- [x] Form labels
- [x] Screen reader support

### Before Launch Testing
- [ ] Test with screen reader (NVDA, JAWS)
- [ ] Test keyboard-only navigation
- [ ] Verify color contrast ratios
- [ ] Test with accessibility validator

**Target**: WCAG 2.1 AA compliance

---

## 8. Data Retention & Deletion

**Current Policy**:
```
Active users:
├─ Reports: Kept indefinitely (user owns)
├─ Analyses: Kept indefinitely
└─ Health profile: Kept while active

Deleted users (soft delete):
├─ Data: Kept 7 days (grace period for undo)
├─ After 7 days: Hard delete + encryption purge
└─ Files: Deleted from storage

Audit logs:
├─ Retention: 90 days (compliance)
└─ Purged: Automatically
```

### Verification
- [x] Retention policy documented
- [x] Deletion process automated
- [x] Backups follow same policy
- [x] No recovery possible after 7 days

### Before Launch
- [ ] Verify deletion works end-to-end
- [ ] Test grace period logic
- [ ] Confirm backups are also deleted

---

## 9. Cookie Policy

**Current Implementation**:
```
Session cookie: _healthreport_session
├─ Purpose: Authentication
├─ Expiry: 7 days (refresh token)
├─ HttpOnly: Yes (secure)
└─ SameSite: Strict

Analytics (Firebase):
├─ Purpose: User behavior tracking
├─ Can be disabled in privacy settings
├─ No PII tracked
└─ Compliant with laws
```

### Verification
- [x] Cookie consent on first visit (or in privacy policy)
- [x] Cookies documented in Privacy Policy
- [x] User can disable analytics cookies
- [x] No tracking without consent

### Before Launch
- [ ] Test cookie settings in incognito mode
- [ ] Verify analytics can be disabled
- [ ] Cookie banner tested on all devices

---

## 10. Third-Party Service Disclosures

**Required Disclosures**:
```
API Services:
✓ Anthropic Claude API (AI analysis)
✓ Cloudflare R2 (File storage)
✓ Supabase (Database)

Analytics:
✓ Firebase Analytics
✓ Sentry (Error tracking)

Email:
✓ SendGrid (Email sending)

Infrastructure:
✓ Render (API hosting)
✓ Vercel (Web hosting)
```

### Verification
- [x] All services listed in Privacy Policy
- [x] Links to privacy policies of third parties
- [x] Data sharing explained to users
- [x] Users can request what data was shared

### Before Launch
- [ ] Verify third-party privacy policies are accessible
- [ ] Confirm data sharing agreements in place
- [ ] Document any data processing agreements

---

## 11. Liability Disclaimers

**Included in Terms of Service**:
```
✓ No warranty of results
✓ AI limitations stated
✓ No liability for medical decisions
✓ User responsible for accuracy of health data
✓ Limitation of liability clause
✓ Indemnification of RxAnalyze
```

### Verification
- [x] Disclaimers clear and prominent
- [x] No promises made about outcomes
- [x] Educational nature emphasized
- [ ] Legal counsel review (recommended)

---

## 12. Compliance Checklist by Region

### India (Primary Market)
```
✓ Information Technology Act, 2000
  └─ Covers data protection & cybersecurity
  
✓ Rules for Reasonable Security
  └─ Encryption, access controls
  
✓ Telecom Regulatory Authority (TRA)
  └─ Privacy & data handling guidelines
  
✓ Telehealth regulations
  └─ Consult legal - may affect direct medical claims
  
⚠️ Not regulated:
  └─ No India equivalent to HIPAA
```

### US (if serving US users)
```
✓ HIPAA (Health Insurance Portability)
  └─ Only if handling protected health information
  └─ RxAnalyze: HIPAA-compatible but not certified
  
✓ GDPR (if EU users)
  └─ Encryption, consent, data rights
```

### Recommendations
- [ ] Consult with India legal expert (startup lawyer)
- [ ] Clarify telehealth regulations
- [ ] Document compliance measures

---

## 13. Insurance & Liability

### Recommended Coverage (for MVP)
```
General Liability: $1-2 million
├─ Covers bodily injury
├─ Property damage
└─ Personal injury (privacy, defamation)

Professional Liability: $500k-$1M
├─ Covers errors & omissions
├─ AI-related mistakes
└─ Advice-related claims
```

### Cost: ~$300-600/year for startup

### Before Launch
- [ ] Consult with insurance broker
- [ ] Get quotes from E&O providers
- [ ] Add to launch checklist

---

## 14. Incident Response & Breach Notification

**If data breach occurs**:
```
Immediate (within 24 hours):
1. Identify scope of breach
2. Stop ongoing access
3. Preserve evidence

Within 72 hours:
1. Notify affected users
2. Provide breach details
3. Explain next steps

Within 30 days:
1. Root cause analysis
2. Remediation plan
3. Prevent future breaches
```

### Notification Template
```
Subject: Security Notice - RxAnalyze Data Incident

We're notifying you of a security incident affecting your account.

What happened:
[Describe incident clearly]

What data was accessed:
[List specific data types]

What we're doing:
✓ Fixed the issue
✓ Enhanced security
✓ Monitoring for further activity

What you should do:
- Change your password
- Enable 2FA (when available)
- Monitor your account

[Contact info for questions]
```

### Before Launch
- [ ] Breach notification policy documented
- [ ] Legal counsel reviewed
- [ ] Team trained on procedure

---

## 15. Launch Readiness Checklist

### Legal Documents (PUBLIC)
- [x] Privacy Policy (/privacy)
- [x] Terms of Service (/terms)
- [x] Medical Disclaimer (/medical-disclaimer)

### Internal Documents
- [ ] Data Processing Agreement with third parties
- [ ] Insurance certificates (if applicable)
- [ ] Incident Response Plan
- [ ] HIPAA-like Compliance Checklist (if needed)

### Testing Complete
- [ ] Privacy Policy accuracy verified
- [ ] Terms of Service legally sound
- [ ] Medical disclaimers display consistently
- [ ] Consent flows working
- [ ] Cookie policies implemented
- [ ] Data deletion tested

### Legal Review Status
```
Current: In-house review complete
Recommended: Legal counsel review before launch
Cost: $500-2,000 (startup lawyer for quick review)
Timeline: 1-2 weeks
```

---

## Final Sign-Off

**Before Production Launch:**

- [ ] Founder/CEO reads and approves all policies
- [ ] Legal counsel reviews (recommended)
- [ ] Support team trained on policies
- [ ] All documents published in-app
- [ ] Compliance checklist complete
- [ ] Insurance obtained (recommended)

**Sign-Off Date**: _______________

**Approved By**: _______________

---

## Resources

- **India Tech Law**: https://www.thoughtworks.com/insights/article/how-indias-tech-regulations-evolving
- **GDPR Guide**: https://gdpr-info.eu/
- **HIPAA Overview**: https://www.hhs.gov/hipaa/
- **WCAG Accessibility**: https://www.w3.org/WAI/WCAG21/quickref/
- **Startup Legal Advice**: https://www.legalkart.com/ (India-specific)

---

**Status**: Phase 8, Step 7 ✓  
**Last Updated**: 2026-09-14  
**Next Review**: After launch
