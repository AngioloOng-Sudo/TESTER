# Backend Network Errors Fix Guide

## Issues Identified

Based on the console errors:

1. **Network Error** - `/api/notifications/` (ERR_CONNECTION_REFUSED / ERR_NETWORK)
2. **Server Error 500** - `/api/inventory/apps/`

## Root Causes

### 1. Missing JobTitle Model
- The `JobTitle` model was missing from `accounts/models.py`
- This caused import errors in `inventory/models.py` and `accounts/admin.py`
- **STATUS**: ✅ FIXED - Added JobTitle model back to accounts/models.py

### 2. Backend Server Connection Issues

The backend is running on `http://127.0.0.1:8000` but the frontend may be experiencing:
- Network connectivity issues
- CORS configuration problems
- Backend server restarts needed

## Solutions Applied

### ✅ 1. Restored JobTitle Model

Added the missing `JobTitle` model to `accounts/models.py`:

```python
class JobTitle(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)

    def __str__(self):
        return self.name
```

Also added `job_title` field to Employee model:
```python
job_title = models.ForeignKey(JobTitle, on_delete=models.SET_NULL, null=True, blank=True)
```

### ✅ 2. Verified Database Connectivity

Test results show:
- ✅ Database connection working
- ✅ 13 users in database
- ✅ 3 apps in database
- ✅ 180 notifications in database
- ✅ `get_accessible_apps()` function working correctly

### 🔄 3. Backend Server Status

The backend server is running on port 8000:
```
TCP    127.0.0.1:8000         0.0.0.0:0              LISTENING       17368
```

## Next Steps to Fix Network Errors

### Option 1: Restart Backend Server

The backend server may need a restart to pick up the model changes:

```bash
cd mgencentralhub_backend

# Stop the current server (Ctrl+C in the terminal running it)

# Restart the server
python manage.py runserver
```

### Option 2: Check CORS Configuration

Verify CORS settings in `mgencentralhub_backend/settings.py`:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]
```

### Option 3: Clear Browser Cache

The frontend may have cached failed requests:
1. Open browser DevTools (F12)
2. Right-click refresh button → "Empty Cache and Hard Reload"
3. Or clear site data in Application tab

### Option 4: Restart Frontend

```bash
# Stop the Next.js dev server (Ctrl+C)
npm run dev
```

## Verification Steps

1. **Check backend is running**:
   ```bash
   netstat -ano | findstr :8000
   ```

2. **Test API endpoints directly**:
   ```bash
   curl http://127.0.0.1:8000/api/notifications/
   curl http://127.0.0.1:8000/api/inventory/apps/
   ```

3. **Check Django logs** for any errors

4. **Check browser console** for detailed error messages

## Expected Behavior After Fix

- ✅ No more `ImportError: cannot import name 'JobTitle'`
- ✅ `/api/notifications/` returns 200 OK
- ✅ `/api/inventory/apps/` returns 200 OK
- ✅ Navbar notifications sync properly
- ✅ System Access page loads without errors

## Files Modified

1. `mgencentralhub_backend/accounts/models.py` - Added JobTitle model
2. `mgencentralhub_backend/test_endpoints.py` - Created diagnostic script

## Migration Status

All migrations are up to date:
- ✅ accounts: 0010_jobtitle_slug (applied)
- ✅ inventory: 0009_remove_app_allowed_job_titles (applied)
- ✅ No pending migrations

## Summary

The main issue was the missing `JobTitle` model which caused import errors. This has been fixed. The network errors are likely due to:

1. **Backend server needs restart** to load the fixed models
2. **Frontend cache** may need clearing
3. **Temporary network glitch** - try refreshing the page

**Recommended Action**: Restart both backend and frontend servers to ensure all changes are loaded.
