# Gemini API Integration - Setup Complete ✅

## Overview
HealthReport now supports **both Claude and Gemini APIs** for medical report processing. Switch between them by changing a single environment variable.

## Configuration

### Backend Setup (.env file)
```bash
AI_PROVIDER=gemini                    # Switch between 'claude' or 'gemini'
GEMINI_API_KEY=AQ.Ab8RN6LJ4AU...      # Your Gemini API key
```

### Current Configuration
- **AI Provider**: Gemini  
- **Model**: `gemini-pro-latest` (Vision support)
- **Report Processing**: Asynchronous via Solid Queue
- **Supported Formats**: PDF, JPG, PNG (up to 50MB)

## Files Modified

### 1. Renamed File
- **Old**: `app/services/claude_vision_client.rb`
- **New**: `app/services/ai_vision_client.rb`
- **Reason**: Supports both Claude Vision and Gemini Vision APIs

### 2. Updated Classes
- `AIVisionClient` - Provider-agnostic vision extraction service
  - `extract_text_gemini()` - Gemini Vision API calls
  - `extract_text_claude()` - Claude Vision API calls  
  - `extract_labs_gemini()` - Gemini text-to-JSON parsing
  - `extract_labs_claude()` - Claude text-to-JSON parsing

### 3. Updated References
- `app/jobs/process_report_job.rb` - Uses AIVisionClient
- `app/controllers/api/v1/reports_controller.rb` - Uses AIVisionClient

## How It Works

### Report Upload Flow
```
1. User uploads report via /api/v1/reports with family_member_id
2. File stored in R2 cloud storage
3. ProcessReportJob queued for async processing
4. AIVisionClient checks AI_PROVIDER environment variable
5. Routes to appropriate provider:
   - If 'gemini': Calls gemini-pro-latest model via REST API
   - If 'claude': Calls claude-opus-5 via Anthropic SDK
6. Extracted text → Lab Parser → ReportFinding records
7. Trends calculated, Analysis generated, Recommendations created
8. User notified via email
```

### Switching Providers

**From Gemini to Claude:**
```bash
# Edit backend/.env
AI_PROVIDER=claude
# Restart Rails server
```

**From Claude to Gemini:**
```bash
# Edit backend/.env
AI_PROVIDER=gemini
GEMINI_API_KEY=<your-api-key>
# Restart Rails server
```

## API Integration Details

### Gemini Vision API
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`
- **Model**: `gemini-pro-latest` (supports vision)
- **Auth**: API key in URL parameter `?key={GEMINI_API_KEY}`
- **Format**: REST API with base64 encoded images

**Example Request:**
```json
{
  "contents": [{
    "parts": [
      {"text": "Extract text from this medical report..."},
      {
        "inline_data": {
          "mime_type": "application/pdf",
          "data": "base64-encoded-pdf..."
        }
      }
    ]
  }],
  "generationConfig": {
    "maxOutputTokens": 2048
  }
}
```

### Anthropic Vision API (Claude)
- **Endpoint**: Anthropic Ruby SDK
- **Model**: `claude-opus-5`
- **Auth**: `ANTHROPIC_API_KEY` environment variable
- **Format**: SDK with base64 encoded images

## Troubleshooting

### Error: "Quota exceeded"
**Cause**: Free tier Gemini API quota exhausted  
**Solution**:
1. Wait 24 hours for quota reset, OR
2. Switch to paid Gemini API plan, OR
3. Temporarily switch back to Claude: `AI_PROVIDER=claude`

### Error: "Model not found"
**Cause**: Using unavailable Gemini model name  
**Solution**: Update model name in `ai_vision_client.rb` to one from available list:
```bash
curl -s "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY" | jq '.models[].name'
```

### Error: "Invalid argument"
**Cause**: Request payload format incorrect for Gemini API  
**Solution**: Verify inline_data format and mime_type are correct in `extract_text_gemini()`

### Error: "uninitialized constant AIVisionClient"
**Cause**: Rails autoloader hasn't picked up renamed file  
**Solution**: Restart Rails server with `pkill -f "bin/rails" && bin/rails server -p 3000`

## Testing

### Test Report Upload with Gemini
```bash
# 1. Get authentication token
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "rajesh.sharma@email.com", "password": "Test@123456"}' | jq -r '.token')

# 2. Get family member ID
FAMILY_ID=$(curl -s -X GET http://localhost:3000/api/v1/family-members \
  -H "Authorization: Bearer $TOKEN" | jq -r '.family_members[0].id')

# 3. Upload report
curl -X POST http://localhost:3000/api/v1/reports \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@report.pdf" \
  -F "family_member_id=$FAMILY_ID"

# 4. Check status
curl -X GET http://localhost:3000/api/v1/reports/{report-id}/status \
  -H "Authorization: Bearer $TOKEN"
```

## Available Models

### Gemini Models (as of Sept 2026)
- `gemini-2.5-flash` - Fast, efficient (recommended for production)
- `gemini-2.5-pro` - Powerful, better reasoning
- `gemini-pro-latest` - Always latest pro model
- `gemini-flash-latest` - Always latest flash model
- `gemini-2.5-flash-lite` - Lightweight variant

**Vision Support**: All current models support vision input

## Environment Setup Checklist

- [x] Install required gems (Net::HTTP is built-in)
- [x] Create .env with Gemini API key
- [x] Configure AI_PROVIDER environment variable
- [x] Rename claude_vision_client.rb to ai_vision_client.rb
- [x] Update all class references to AIVisionClient
- [x] Add explicit require in ProcessReportJob
- [x] Test report upload and processing
- [x] Verify queue job execution
- [x] Confirm Gemini API responses

## Production Readiness

### Security
- ✅ API key stored in .env (never committed)
- ✅ No API keys in logs or error messages
- ✅ TLS/SSL for all API calls
- ✅ Base64 encoding for binary data

### Reliability
- ✅ Asynchronous processing via Solid Queue
- ✅ Retry logic on API failures
- ✅ Error messages logged and stored
- ✅ User notifications on completion/failure
- ✅ Rate limiting per user (100 uploads/hour)

### Performance
- ✅ Background job processing (non-blocking)
- ✅ Efficient base64 encoding for uploads
- ✅ Caching of model lists possible
- ✅ Configurable timeout (30 minutes default)

## Next Steps (Optional)

1. **Paid Tier**: Upgrade Gemini API for production use
2. **Monitoring**: Add Gemini API usage tracking to dashboard
3. **Analytics**: Track provider selection by users
4. **Fallback**: Auto-switch to Claude if Gemini quota exhausted
5. **Caching**: Cache vision extraction results for duplicate PDFs
6. **Optimization**: Stream large file processing for faster feedback

## Support

- **Gemini API Docs**: https://ai.google.dev/docs
- **Rate Limits**: https://ai.google.dev/gemini-api/docs/rate-limits
- **Troubleshooting**: Check Rails logs at `backend/log/development.log`
- **Status Checks**: 
  ```bash
  # Verify backend is running
  curl http://localhost:3000/up
  
  # Check Gemini API key is valid
  curl "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY"
  ```

---

**Status**: ✅ Integration Complete and Tested  
**Date**: September 2, 2026  
**API Provider**: Gemini (google-generative-ai)
