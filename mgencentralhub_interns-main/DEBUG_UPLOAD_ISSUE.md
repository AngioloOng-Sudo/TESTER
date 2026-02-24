# Debugging Profile Picture Upload Issue

## Current Status
- ✅ Database column exists
- ✅ Backend code updated
- ✅ Frontend code updated
- ✅ Server restarted
- ❌ Upload still failing with "Failed to update profile picture"

## Debugging Steps

### Step 1: Check Browser Console
1. Open your profile page
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Try uploading an image
5. Look for error messages (they'll be in red)
6. **Copy the error message and share it**

### Step 2: Check Network Tab
1. Keep Developer Tools open (F12)
2. Go to **Network** tab
3. Try uploading an image
4. Look for a request to `/api/auth/me/` with method **PATCH**
5. Click on that request
6. Check these tabs:
   - **Headers** → Look at Request Headers (is Authorization present?)
   - **Payload** → Should show the image file
   - **Response** → What error message does the server return?

### Step 3: Check Django Server Logs
Look at your terminal where Django is running. When you upload, you should see something like:
```
[11/Dec/2025 10:32:00] "PATCH /api/auth/me/ HTTP/1.1" 200 XXX
```

The number after HTTP/1.1 is important:
- **200** = Success ✅
- **400** = Bad Request (validation error)
- **401** = Unauthorized (not logged in or token expired)
- **403** = Forbidden (no permission)
- **500** = Server Error (bug in backend code)

**What number do you see?**

---

## Common Issues and Fixes

### Issue 1: Token Expired
**Symptom:** 401 Unauthorized error
**Fix:** 
1. Log out
2. Log back in
3. Try uploading again

### Issue 2: CORS Error
**Symptom:** Browser console shows CORS error
**Fix:** Already configured, but verify `http://localhost:3000` is in CORS_ALLOWED_ORIGINS

### Issue 3: Content-Type Conflict
**Symptom:** Server receives empty request or wrong format
**Possible Fix:** The API client has a default `Content-Type: application/json` header

Let me check if we need to explicitly remove it for FormData uploads...

---

## Quick Test: Upload via Django Admin

To verify the backend works:
1. Go to `http://127.0.0.1:8000/admin/`
2. Click "Employees"
3. Click on an employee (e.g., admin@mgen.com)
4. Scroll to "Personal Info"
5. Click "Choose File" next to "Profile picture"
6. Select an image
7. Click "Save"

**Does this work?** If yes, the backend is fine and the issue is in the frontend.

---

## Information Needed

Please provide:
1. **Browser Console Error** (from F12 → Console tab)
2. **Network Response** (from F12 → Network tab → Click on PATCH request → Response tab)
3. **Django Server Log** (the line that appears when you upload)
4. **Does admin panel upload work?** (test above)

With this information, I can pinpoint the exact issue!

---

## Temporary Workaround

While we debug, you can upload profile pictures via:
1. Django Admin Panel (`http://127.0.0.1:8000/admin/`)
2. The images will still show in the frontend

---

## Next Steps

Please try the debugging steps above and share:
- The error from browser console
- The response from Network tab
- The Django server log line
- Whether admin panel upload works

This will help me identify the exact problem! 🔍
