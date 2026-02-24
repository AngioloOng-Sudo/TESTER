# Microsoft SSO - Redirect URI Update Request

Hi Ma'am Pau,

Thank you for setting up the Azure AD app registration! I've completed the Microsoft SSO implementation for Central Hub.

## ✅ What's Been Completed

All tasks (T-01 through T-06) have been implemented:
- ✅ Backend OAuth flow with MSAL
- ✅ Tenant restriction (Microgenesis only)
- ✅ Employee account linking
- ✅ Frontend SSO button
- ✅ Session management with JWT tokens

## ⚠️ Action Needed

To complete the setup, please add these redirect URIs to the Azure AD app registration:

### **Redirect URIs to Add:**

1. **Frontend Callback (Required)**:
   ```
   http://localhost:3000/auth/callback
   ```

2. **Backend Callback (Optional - for future use)**:
   ```
   http://localhost:8000/api/auth/microsoft/callback
   ```

### **How to Add Redirect URIs:**

1. Go to **Azure Portal** (portal.azure.com)
2. Navigate to: **Azure Active Directory** → **App registrations**
3. Select: **centralhub-sso**
4. Click: **Authentication** (left sidebar)
5. Under **Platform configurations** → **Web**:
   - Click **Add URI**
   - Add: `http://localhost:3000/auth/callback`
   - Click **Add URI** again
   - Add: `http://localhost:8000/api/auth/microsoft/callback`
6. Click **Save**

## 📋 Current Configuration

- **App Name**: centralhub-sso
- **Client ID**: 8c191d94-d159-4127-898f-97579713adc0
- **Tenant ID**: ff98a933-307d-4722-ad9d-be07aa927128
- **Current Redirect URI**: http://localhost/oauth/callback
- **New URIs Needed**: (see above)

## 🧪 Testing

Once the redirect URIs are added, I can test the complete SSO flow:
1. Click "Microsoft" button on login page
2. Redirect to Microgenesis Microsoft login
3. Authenticate with @mgenesis.com account
4. Return to Central Hub and log in automatically

## 📝 Note

The redirect URIs include port numbers (`:3000` for Next.js, `:8000` for Django) which are required for local development. When we deploy to production, we'll add the production URLs as well.

Please let me know once the redirect URIs are added so I can test the SSO flow!

Thank you!
- Jerwin
