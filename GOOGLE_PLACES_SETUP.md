# Google Places API Setup Guide

This application can fetch real doctor data from **Google Places API** in real-time!

## 🚀 Quick Setup (3 Steps)

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Sign in with your Google account (create one if needed)
3. Click **"Create Project"** and enter a name (e.g., "HealthReport")
4. Wait for the project to be created

### Step 2: Enable Places API
1. In Google Cloud Console, go to **"APIs & Services"** → **"Library"**
2. Search for **"Places API"**
3. Click on it and press **"Enable"**
4. Wait 30 seconds for it to activate

### Step 3: Create API Key
1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** → **"API Key"**
3. Copy the API key
4. Add to your `.env` file:

```bash
# Backend .env
GOOGLE_PLACES_API_KEY=YOUR_API_KEY_HERE
```

⚠️ **Replace `YOUR_API_KEY_HERE` with your actual API key**

---

## 💰 Pricing & Limits

- **Free Tier**: 200 free requests per month (plenty for testing!)
- **After free tier**: $7 per 1000 requests
- **Setup billing**: Optional (card required for production)

---

## 🔍 How It Works

### Real-time Search
```
User enters location → Backend queries Google Places → Shows real doctor data
```

**Example API Calls:**

**Search by location name:**
```bash
GET /api/v1/doctors/google-search?location=Mumbai&specialty=Cardiologist
```

**Search by geolocation:**
```bash
GET /api/v1/doctors/search?lat=19.076&lng=72.8777&radius=20&use_google=true
```

---

## 📊 Data You Get

From Google Places API:
- ✅ Doctor/Hospital name
- ✅ Real address & coordinates
- ✅ Rating & reviews
- ✅ Opening hours
- ✅ Phone number (when available)
- ✅ Photos
- ✅ Google Maps link

---

## ⚙️ Configuration Options

**In the backend** (`app/services/google_places_service.rb`):

```ruby
# Adjust search radius
radius_km = 20  # 20km default

# Change specialty search
specialty = 'doctor'  # or 'hospital', 'cardiologist', etc.
```

---

## 🐛 Troubleshooting

**Error: "Google API key not configured"**
- Check `.env` file has `GOOGLE_PLACES_API_KEY` set
- Restart the backend server

**No results found**
- Location name might be misspelled
- Try using city name only (e.g., "Mumbai" instead of "Dr. Clinic Mumbai")
- Google Places might not have data for that area

**Quota exceeded**
- You've hit the free tier limit
- Wait for next month or enable billing in Google Cloud Console

---

## 🎯 Best Practices

1. **Cache results** - Store search results in database to reduce API calls
2. **Error handling** - App falls back to local database if Google fails
3. **Limit radius** - Keep radius <= 50km for better results
4. **Test first** - Test with popular cities (Mumbai, Delhi, Bangalore, etc.)

---

## 📱 Frontend Integration

The Doctors page now:
1. Shows **local doctors first** (from your database)
2. Falls back to **Google Places** if no local results
3. Can be toggled with `use_google=true` parameter

**Users experience**:
- Fast search for common locations
- Real data from Google when you don't have local doctors
- No admin needed - automatic!

---

## 🔑 Keep Your API Key Safe

- ❌ Never commit `.env` file to Git
- ✅ Use environment variables in production
- ✅ Restrict API key to your domain
- ✅ Monitor usage in Google Cloud Console

---

## Next Steps

1. Get API key (steps above)
2. Add to `.env`: `GOOGLE_PLACES_API_KEY=your_key`
3. Restart backend: `rails s`
4. Test: Go to http://localhost:3001/doctors
5. Search for a city → See real doctors from Google!

---

**Questions?** Check Google Cloud docs: https://developers.google.com/maps/documentation/places/web-service/overview
