# How to Restart Django Backend Server

## Quick Restart Steps

### Option 1: Using Terminal (Recommended)

1. **Stop the current server:**
   - Find the terminal/command prompt running Django
   - Press `Ctrl + C` to stop the server
   - Wait for it to fully stop

2. **Start the server again:**
   ```bash
   cd c:\Users\itsddev.intern5\Documents\GitHub\mgencentralhub_interns\mgencentralhub_backend
   python manage.py runserver
   ```

3. **Verify it's running:**
   - You should see: `Starting development server at http://127.0.0.1:8000/`
   - Open browser and go to: `http://localhost:8000/admin/`

### Option 2: Force Kill and Restart (If server is stuck)

1. **Kill all Python processes:**
   ```powershell
   Get-Process python | Stop-Process -Force
   ```

2. **Start fresh:**
   ```bash
   cd c:\Users\itsddev.intern5\Documents\GitHub\mgencentralhub_interns\mgencentralhub_backend
   python manage.py runserver
   ```

## Troubleshooting "Failed to update profile picture"

### Common Causes and Solutions:

#### 1. **Backend Not Running**
**Check:** Is the Django server running?
```bash
# You should see output like:
# Watching for file changes with StatReloader
# Performing system checks...
# Django version X.X.X, using settings 'mgencentralhub_backend.settings'
# Starting development server at http://127.0.0.1:8000/
```

**Fix:** Restart the server using steps above

#### 2. **CORS Issues**
**Symptom:** Browser console shows CORS error
**Check:** `mgencentralhub_backend/mgencentralhub_backend/settings.py`
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Make sure this matches your frontend URL
]
```

**Fix:** If frontend is on different port, add it to CORS_ALLOWED_ORIGINS

#### 3. **Authentication Token Expired**
**Symptom:** 401 Unauthorized error in browser console
**Fix:** 
- Log out and log back in
- Check if JWT token is still valid

#### 4. **File Upload Size Limit**
**Symptom:** Large files fail to upload
**Check:** Django settings for max upload size
**Fix:** Add to `settings.py`:
```python
# Maximum upload size (in bytes) - 10MB
DATA_UPLOAD_MAX_MEMORY_SIZE = 10485760
FILE_UPLOAD_MAX_MEMORY_SIZE = 10485760
```

#### 5. **Media Directory Permissions**
**Symptom:** Upload succeeds but image doesn't save
**Check:** Does `mgencentralhub_backend/media/profile_pictures/` exist?
**Fix:** 
```bash
cd mgencentralhub_backend
mkdir -p media/profile_pictures
```

#### 6. **Pillow Not Installed**
**Symptom:** Error about ImageField
**Check:** 
```bash
pip list | findstr Pillow
```
**Fix:** 
```bash
pip install Pillow
```

## Debugging Steps

### 1. Check Backend Logs
When you upload, watch the Django terminal for error messages:
```
[11/Dec/2025 10:00:00] "PATCH /api/auth/me/ HTTP/1.1" 500 XXX
```
- `200` = Success ✅
- `400` = Bad Request (validation error)
- `401` = Unauthorized (login required)
- `500` = Server Error (check Django logs)

### 2. Check Browser Console
Open Developer Tools (F12) → Console tab
Look for:
- Network errors (red text)
- CORS errors
- 404 errors (endpoint not found)

### 3. Check Network Tab
Developer Tools → Network tab
- Find the PATCH request to `/api/auth/me/`
- Check Request Headers (should include Authorization token)
- Check Request Payload (should include profile_picture file)
- Check Response (error message details)

### 4. Test API Directly
Use curl or Postman to test the endpoint:
```bash
# Get your access token from localStorage in browser console
# Then test:
curl -X GET http://localhost:8000/api/auth/me/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Quick Checklist

Before uploading, verify:
- [ ] Django backend is running (`http://localhost:8000`)
- [ ] Next.js frontend is running (`http://localhost:3000`)
- [ ] You are logged in
- [ ] Browser console shows no errors
- [ ] Image file is less than 5MB
- [ ] Image file is a valid format (JPG, PNG, GIF, WebP)

## Server Status Commands

### Check if Django is running:
```powershell
Get-Process python
```

### Check which port is being used:
```powershell
netstat -ano | findstr :8000
```

### Kill process on port 8000 (if needed):
```powershell
# Find PID from netstat output, then:
Stop-Process -Id [PID] -Force
```

## Common Error Messages and Fixes

| Error Message | Cause | Solution |
|---------------|-------|----------|
| "Failed to update profile picture" | Backend not responding | Restart Django server |
| "Please select a valid image file" | Wrong file type | Use JPG, PNG, GIF, or WebP |
| "Image size should be less than 5MB" | File too large | Compress or resize image |
| CORS error in console | Frontend/backend mismatch | Check CORS settings |
| 401 Unauthorized | Token expired | Log out and log back in |
| 500 Internal Server Error | Backend code error | Check Django terminal logs |

## After Restarting

1. **Clear browser cache** (Ctrl + Shift + Delete)
2. **Refresh the page** (F5)
3. **Try uploading again**
4. **Check Django terminal** for any error messages

## Still Not Working?

### Check these files for syntax errors:

1. **Backend:**
   - `mgencentralhub_backend/accounts/models.py`
   - `mgencentralhub_backend/accounts/views.py`
   - `mgencentralhub_backend/accounts/serializers.py`

2. **Frontend:**
   - `components/profile/ProfileSettings.tsx`

### Run Django system check:
```bash
cd mgencentralhub_backend
python manage.py check
```

### Check migrations are applied:
```bash
python manage.py showmigrations accounts
```
Should show `[X]` next to `0002_employee_profile_picture`

## Need More Help?

Check the Django terminal output when you try to upload. The error message there will tell you exactly what's wrong!
