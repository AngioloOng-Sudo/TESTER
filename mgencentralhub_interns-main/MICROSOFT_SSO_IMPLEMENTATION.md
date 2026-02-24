# Microsoft SSO Implementation for Microgenesis Central Hub

## 📋 Overview

This document describes the complete implementation of Microsoft Single Sign-On (SSO) authentication for the Microgenesis Central Hub application. This allows employees to log in using their Microgenesis Microsoft accounts (@mgenesis.com).

---

## ✅ Completed Tasks

### **T-01: Set Up Azure AD App for SSO** ✅
**Status**: Completed by Ma'am Pau

**Azure AD App Details:**
- **App Name**: centralhub-sso
- **Application (Client) ID**: `8c191d94-d159-4127-898f-97579713adc0`
- **Directory (Tenant) ID**: `ff98a933-307d-4722-ad9d-be07aa927128`
- **Client Secret**: `yZ78Q~b2ddvkliY6cnkpjA3A3xpurfILBK5qnbet` (Expires: 7/20/2026)
- **Redirect URI**: `http://localhost/oauth/callback`
- **Account Type**: Single tenant (Microgenesis only)

**⚠️ Action Required:**
Ask Ma'am Pau to add these additional redirect URIs:
1. `http://localhost:3000/auth/callback` (for Next.js frontend)
2. `http://localhost:8000/api/auth/microsoft/callback` (for Django backend - optional)

---

### **T-02: Implement Microsoft SSO Backend** ✅
**Status**: Completed

**Files Created/Modified:**

1. **`mgencentralhub_backend/accounts/microsoft_sso.py`** (NEW)
   - `MicrosoftSSOHandler` class
   - Handles OAuth 2.0 / OpenID Connect flow
   - Uses MSAL (Microsoft Authentication Library)
   - Methods:
     - `get_authorization_url()` - Generate Microsoft login URL
     - `acquire_token_by_auth_code()` - Exchange code for token
     - `validate_token_and_get_user_info()` - Validate and extract user info
     - `get_or_create_user()` - Link to employee account
     - `authenticate()` - Complete authentication flow

2. **`mgencentralhub_backend/accounts/microsoft_sso_views.py`** (NEW)
   - `microsoft_login()` - Initiate SSO flow
   - `microsoft_callback()` - Handle callback and create session
   - `microsoft_config()` - Provide config to frontend

3. **`mgencentralhub_backend/accounts/urls.py`** (MODIFIED)
   - Added SSO endpoints:
     - `/api/auth/microsoft/login/`
     - `/api/auth/microsoft/callback/`
     - `/api/auth/microsoft/config/`

4. **`mgencentralhub_backend/.env`** (MODIFIED)
   - Added Azure AD credentials:
     ```env
     AZURE_AD_CLIENT_ID=8c191d94-d159-4127-898f-97579713adc0
     AZURE_AD_CLIENT_SECRET=yZ78Q~b2ddvkliY6cnkpjA3A3xpurfILBK5qnbet
     AZURE_AD_TENANT_ID=ff98a933-307d-4722-ad9d-be07aa927128
     AZURE_AD_REDIRECT_URI=http://localhost/oauth/callback
     FRONTEND_URL=http://localhost:3000
     ```

**Packages Installed:**
```bash
pip install msal requests pyjwt cryptography
```

---

### **T-03: Restrict Login to Microgenesis Tenant** ✅
**Status**: Completed

**Implementation:**
- Tenant validation in `microsoft_sso.py` → `validate_token_and_get_user_info()`
- Checks `tid` (tenant ID) claim in ID token
- Rejects authentication if tenant ID doesn't match Microgenesis tenant
- Error message: "Access denied: Only Microgenesis employees can log in"

**Code Location:**
```python
# mgencentralhub_backend/accounts/microsoft_sso.py
token_tenant_id = id_token_claims.get('tid')
if token_tenant_id != self.tenant_id:
    raise AuthenticationFailed(
        "Access denied: Only Microgenesis employees can log in"
    )
```

---

### **T-04: Link Microsoft Login to Employee Accounts** ✅
**Status**: Completed

**Database Changes:**
- Added `microsoft_id` field to `Employee` model
- Stores Azure AD Object ID (`oid` claim)
- Unique constraint to prevent duplicate linkages
- Migration created: `0012_employee_microsoft_id.py`

**Files Modified:**
1. **`mgencentralhub_backend/accounts/models.py`**
   - Added `microsoft_id` field to `Employee` model

**Matching Logic:**
- Finds employee by email address
- Links Microsoft ID on first SSO login
- Validates Microsoft ID on subsequent logins
- Blocks access if no employee account exists

**Code Location:**
```python
# mgencentralhub_backend/accounts/microsoft_sso.py → get_or_create_user()
user = User.objects.get(email=email)
if not user.microsoft_id:
    user.microsoft_id = microsoft_id
    user.save()
```

---

### **T-05: Connect Frontend SSO Button** ✅
**Status**: Completed

**Files Modified:**

1. **`src/app/loginPage/page.tsx`**
   - Added `handleMicrosoftLogin()` function
   - Connected Microsoft button to SSO flow
   - Redirects to `/api/auth/microsoft/login/`

2. **`src/app/auth/callback/page.tsx`** (NEW)
   - Handles OAuth callback from Microsoft
   - Receives authorization code
   - Sends code to backend for validation
   - Stores JWT tokens
   - Redirects to appropriate dashboard

**User Flow:**
1. User clicks "Microsoft" button on login page
2. Redirected to Microsoft login (Microgenesis branded)
3. User logs in with @mgenesis.com account
4. Microsoft redirects to `/auth/callback?code=xxx`
5. Callback page sends code to backend
6. Backend validates and returns JWT tokens
7. Frontend stores tokens and redirects to dashboard

---

### **T-06: Handle Sessions for SSO Users** ✅
**Status**: Completed

**Session Management:**
- Uses JWT tokens (same as regular login)
- Tokens created in `microsoft_callback()` view
- Access token and refresh token returned
- Stored in localStorage by frontend
- Same session handling as password-based login

**Logout:**
- Frontend clears tokens from localStorage
- Backend invalidates session (if using server-side sessions)
- Optional: Redirect to Microsoft logout URL

**Code Location:**
```python
# mgencentralhub_backend/accounts/microsoft_sso_views.py
refresh = RefreshToken.for_user(user)
access_token = str(refresh.access_token)
refresh_token = str(refresh)
```

---

## 🔧 Testing the Implementation

### **Prerequisites:**
1. Ask Ma'am Pau to add redirect URIs (see T-01 above)
2. Ensure backend is running on `http://localhost:8000`
3. Ensure frontend is running on `http://localhost:3000`

### **Test Steps:**

1. **Start Backend:**
   ```bash
   cd mgencentralhub_backend
   python manage.py runserver
   ```

2. **Start Frontend:**
   ```bash
   cd ..
   npm run dev
   ```

3. **Test SSO Flow:**
   - Go to `http://localhost:3000/loginPage`
   - Click "Microsoft" button
   - Should redirect to Microsoft login (Microgenesis branded)
   - Log in with your @mgenesis.com account
   - Should redirect back and log you in
   - Check that you're redirected to appropriate dashboard

### **Expected Behavior:**
- ✅ Microsoft button redirects to Microgenesis login page
- ✅ Only @mgenesis.com accounts can log in
- ✅ User is matched to existing employee account
- ✅ JWT tokens are created and stored
- ✅ User is redirected to correct dashboard
- ✅ Session persists across page refreshes

### **Troubleshooting:**

**Error: "redirect_uri_mismatch"**
- Solution: Ask Ma'am Pau to add `http://localhost:3000/auth/callback` to Azure AD app

**Error: "No employee account found"**
- Solution: Ensure your @mgenesis.com email exists in the Employee database

**Error: "Access denied: Only Microgenesis employees can log in"**
- Solution: Ensure you're using a @mgenesis.com account, not a personal Microsoft account

---

## 📁 File Structure

```
mgencentralhub_interns/
├── mgencentralhub_backend/
│   ├── accounts/
│   │   ├── microsoft_sso.py          # NEW - SSO handler
│   │   ├── microsoft_sso_views.py    # NEW - API endpoints
│   │   ├── models.py                 # MODIFIED - Added microsoft_id field
│   │   ├── urls.py                   # MODIFIED - Added SSO routes
│   │   └── migrations/
│   │       └── 0012_employee_microsoft_id.py  # NEW - Migration
│   └── .env                          # MODIFIED - Added Azure credentials
└── src/
    └── app/
        ├── loginPage/
        │   └── page.tsx              # MODIFIED - Added SSO button
        └── auth/
            └── callback/
                └── page.tsx          # NEW - OAuth callback handler
```

---

## 🔐 Security Features

1. **Tenant Restriction**: Only Microgenesis tenant users can authenticate
2. **CSRF Protection**: State parameter validates callback authenticity
3. **Token Validation**: Backend validates all tokens server-side
4. **Email Matching**: Users must exist in employee database
5. **Microsoft ID Verification**: Prevents account takeover
6. **HTTPS Required**: Production must use HTTPS
7. **Secret Management**: Client secret stored in .env (not committed to git)

---

## 🚀 Production Deployment

### **Before Deploying:**

1. **Update Redirect URIs in Azure:**
   - Add production URL: `https://your-domain.com/auth/callback`

2. **Update Environment Variables:**
   ```env
   AZURE_AD_REDIRECT_URI=https://your-domain.com/auth/callback
   FRONTEND_URL=https://your-domain.com
   ```

3. **Enable HTTPS:**
   - OAuth 2.0 requires HTTPS in production
   - Configure SSL certificate

4. **Security Checklist:**
   - ✅ Client secret not in git
   - ✅ HTTPS enabled
   - ✅ CORS configured correctly
   - ✅ Rate limiting enabled
   - ✅ Logging configured

---

## 📝 API Endpoints

### **1. Initiate Microsoft Login**
```
GET /api/auth/microsoft/login/
```
**Response**: Redirects to Microsoft login page

### **2. Handle OAuth Callback**
```
POST /api/auth/microsoft/callback/
```
**Request Body:**
```json
{
  "code": "authorization_code_from_microsoft",
  "state": "csrf_state_token"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Successfully authenticated with Microsoft",
  "user": {
    "id": 1,
    "email": "user@mgenesis.com",
    "first_name": "John",
    "last_name": "Doe",
    "system_role": "employee"
  },
  "access": "jwt_access_token",
  "refresh": "jwt_refresh_token",
  "auth_method": "microsoft_sso"
}
```

### **3. Get Azure AD Config**
```
GET /api/auth/microsoft/config/
```
**Response:**
```json
{
  "client_id": "8c191d94-d159-4127-898f-97579713adc0",
  "tenant_id": "ff98a933-307d-4722-ad9d-be07aa927128",
  "redirect_uri": "http://localhost/oauth/callback",
  "authority": "https://login.microsoftonline.com/ff98a933-307d-4722-ad9d-be07aa927128"
}
```

---

## 🎯 Next Steps

1. **Ask Ma'am Pau to update redirect URIs** (see T-01)
2. **Test the SSO flow** with your @mgenesis.com account
3. **Verify employee account linking** works correctly
4. **Test logout functionality**
5. **Prepare for production deployment**

---

## 👤 Implementation By

**Developer**: Jerwin  
**Date**: January 29, 2026  
**Tasks**: T-01 through T-06 (Microsoft SSO Implementation)

---

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Ensure redirect URIs are configured in Azure AD
4. Check backend logs for detailed error messages
5. Contact Ma'am Pau for Azure AD configuration issues

---

**Status**: ✅ Implementation Complete - Pending Redirect URI Update
