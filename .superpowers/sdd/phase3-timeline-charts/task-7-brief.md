# Task 7: Integration Testing

**Context:** You're verifying that all components work together end-to-end. This is a manual testing task that validates the complete timeline feature by uploading a report, generating trends data, and testing all UI interactions.

**Location in project:** Full stack - backend (Rails 3000) + frontend (Next.js 3001)

---

## What to Test

### Prerequisites

Before starting, ensure:
- Backend Rails server running on port 3000
- Frontend Next.js server running on port 3001
- You have valid auth token (login to app first)

### Test Sequence

#### 1. Verify Available Tests Endpoint

```bash
# Get auth token (check localStorage in browser console after login, or use test account JWT)
# Run:
curl -X GET http://localhost:3000/api/v1/trends/available-tests \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected: 200 OK
# Response format: [{"test_name": "Cholesterol", "count": 3, "latest_date": "2026-08-31"}, ...]
# ✓ Should return array of available tests
# ✓ Count should be > 0 (from uploaded reports)
# ✓ Dates in ISO8601 format (YYYY-MM-DD)
```

#### 2. Verify Trend Data Endpoint

```bash
curl -X GET "http://localhost:3000/api/v1/trends/Cholesterol?start_date=2026-01-01" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected: 200 OK
# Response format: {"test_name": "Cholesterol", "data": [{date, value, unit, reference_min, reference_max, report_id, status}, ...]}
# ✓ test_name matches request
# ✓ data is array (may be empty if no matching records)
# ✓ Each record has date (ISO8601), value (float), unit (string), status (normal/low/high)
# ✓ reference_min/max are floats or null
# ✓ status calculated correctly based on reference range
```

#### 3. Test Health Timeline Page

In browser at http://localhost:3001:

1. **Load page**
   - [ ] Page loads without errors
   - [ ] Header "Health Timeline" visible
   - [ ] Back to Dashboard link works
   - [ ] Medical disclaimer displayed

2. **Time Range Selector**
   - [ ] All 4 buttons visible (3 Months, 6 Months, 1 Year, All Time)
   - [ ] "1 Year" selected by default (blue background)
   - [ ] Clicking other buttons changes selection
   - [ ] Chart updates when time range changes

3. **Available Tests**
   - [ ] Tests list loads from API
   - [ ] Test buttons show test name + count
   - [ ] Clicking test button selects it (blue highlight)
   - [ ] First test auto-selected on page load

4. **Chart Display**
   - [ ] Chart renders when test selected
   - [ ] Trend line visible (blue line)
   - [ ] Reference min/max lines visible (dashed gray lines)
   - [ ] Tooltip appears on hover
   - [ ] X-axis shows dates (formatted, readable)
   - [ ] Y-axis shows unit label
   - [ ] Legend visible
   - [ ] Status summary shows normal/low/high counts

5. **Trend Insights**
   - [ ] Latest value displayed with unit
   - [ ] Reading count matches data length
   - [ ] Time span in days calculated correctly

6. **Error Handling**
   - [ ] Select invalid/nonexistent test → error message displayed
   - [ ] Missing auth token → redirect to login
   - [ ] API failure → error message (not crash)

7. **PDF Export (if Task 6 completed)**
   - [ ] Export PDF button visible in chart
   - [ ] Click button → PDF downloads
   - [ ] Filename correct: `Cholesterol-trends-2026-08-31.pdf`
   - [ ] PDF opens and shows chart

8. **Responsive Design**
   - [ ] Test on mobile (DevTools) → 1 column tests, responsive chart
   - [ ] Test on tablet (DevTools) → 2-3 column tests
   - [ ] Test on desktop → 4 column tests
   - [ ] Chart adjusts width (not fixed)

#### 4. Cross-User Isolation

1. Login with User A
2. Note available tests
3. Logout
4. Login with User B
5. [ ] User B sees only their own tests
6. [ ] API returns 401/403 for User A's data when using User B's token

#### 5. Commit Results

After all tests pass, create a commit:

```bash
git add -A
git commit -m "test: integration testing of health timeline feature complete"
```

---

## Acceptance Criteria

- ✓ Both API endpoints return 200 OK and correct format
- ✓ Health Timeline page loads without errors
- ✓ All UI elements render (header, disclaimer, selector, tests, chart, insights)
- ✓ Time range selector filters data correctly
- ✓ Test selection loads trend data
- ✓ Chart renders with trend line, reference ranges, tooltips
- ✓ Status summary calculates correctly (normal/low/high)
- ✓ Error handling works (missing auth, API failure, invalid test)
- ✓ PDF export works (if Task 6 completed)
- ✓ Responsive design verified (mobile, tablet, desktop)
- ✓ Cross-user isolation verified (users only see own data)
- ✓ No console errors or warnings
- ✓ All navigation links work (back to dashboard, etc.)

---

## Notes

- This is manual testing, not automated. The goal is to verify the entire feature works in a realistic scenario.
- If you find bugs, note them but keep going — they'll be addressed after this task.
- If an API endpoint fails, verify the backend is running and the token is valid.
- If the chart doesn't render, check browser console for errors.
- Responsive testing can be done with Chrome DevTools Device Emulation (DevTools → F12 → Ctrl+Shift+M).
