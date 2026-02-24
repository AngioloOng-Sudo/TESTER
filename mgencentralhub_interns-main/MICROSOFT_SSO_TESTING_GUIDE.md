# Microsoft SSO Testing Guide

## 🧪 How to Test the Microsoft SSO Implementation

### **Prerequisites**
- ✅ Ma'am Pau has added the redirect URIs to Azure AD
- ✅ Backend is running on port 8000
- ✅ Frontend is running on port 3000
- ✅ You have a @mgenesis.com Microsoft account

---

## **Step-by-Step Testing**

### **1. Start the Backend**
```bash
cd mgencentralhub_backend
python manage.py runserver
```
**Expected**: Server starts on `http://127.0.0.1:8000`

### **2. Start the Frontend**
```bash
cd ..
npm run dev
```
**Expected**: Next.js starts on `http://localhost:3000`

### **3. Test the SSO Flow**

1. **Open Login Page**
   - Go to: `http://localhost:3000/loginPage`
   - You should see the login form with a "Microsoft" button

2. **Click Microsoft Button**
   - Click the "Microsoft" button
   - **Expected**: Redirects to Microsoft login page
   - **Should see**: Microgenesis branding (logo and background)

3. **Log In with Microsoft**
   - Enter your @mgenesis.com email
   - Enter your password
   - **Expected**: Microsoft authenticates you

4. **Callback and Redirect**
   - **Expected**: Redirects to `http://localhost:3000/auth/callback`
   - **Should see**: Loading spinner with "Authenticating with Microsoft..."
   - **Then**: Success message "Successfully authenticated! Redirecting..."
   - **Finally**: Redirects to your dashboard (admin or employee)

5. **Verify Login**
   - Check that you're logged in
   - Check that your profile info is displayed
   - Check that navigation works correctly

---

## **✅ Success Criteria**

- ✅ Microsoft button works and redirects to Microsoft login
- ✅ Microgenesis branding appears on Microsoft login page
- ✅ Only @mgenesis.com accounts can log in
- ✅ User is matched to existing employee account
- ✅ Callback page shows success message
- ✅ User is redirected to correct dashboard
- ✅ Session persists (refresh page and still logged in)
- ✅ Logout works correctly

---

## **❌ Common Errors and Solutions**

### **Error: "redirect_uri_mismatch"**
**Cause**: Redirect URI not configured in Azure AD  
**Solution**: Ask Ma'am Pau to add `http://localhost:3000/auth/callback`

### **Error: "No employee account found for [email]"**
**Cause**: Your email doesn't exist in the Employee database  
**Solution**: Ask admin to create an employee account with your @mgenesis.com email

### **Error: "Access denied: Only Microgenesis employees can log in"**
**Cause**: Using a personal Microsoft account instead of @mgenesis.com  
**Solution**: Use your @mgenesis.com account

### **Error: "Failed to acquire token"**
**Cause**: Client secret or configuration issue  
**Solution**: Check `.env` file has correct credentials

### **Error: "Microsoft account mismatch"**
**Cause**: Microsoft ID already linked to different account  
**Solution**: Contact admin to resolve account linkage

---

## **🔍 Debugging**

### **Check Backend Logs**
```bash
# In backend terminal, watch for errors
# Should see requests to /api/auth/microsoft/login/ and /callback/
```

### **Check Frontend Console**
```javascript
// Open browser DevTools (F12) → Console
// Should see:
// - "Microsoft login initiated"
// - "Callback received"
// - "Authentication successful"
```

### **Check Network Tab**
```
1. Open DevTools → Network tab
2. Click Microsoft button
3. Should see:
   - Redirect to login.microsoftonline.com
   - Redirect to localhost:3000/auth/callback
   - POST to /api/auth/microsoft/callback/
   - Response with tokens
```

### **Check Stored Tokens**
```javascript
// In browser console:
localStorage.getItem('access_token')
localStorage.getItem('refresh_token')
localStorage.getItem('user')
// Should all return values
```

---

## **📝 Test Scenarios**

### **Scenario 1: First-Time SSO Login**
- User has employee account but never used SSO
- **Expected**: Microsoft ID is linked to account
- **Verify**: Check database that `microsoft_id` field is populated

### **Scenario 2: Repeat SSO Login**
- User already logged in with SSO before
- **Expected**: Microsoft ID is validated and login succeeds
- **Verify**: Login is faster (no account linking needed)

### **Scenario 3: Wrong Tenant**
- Try logging in with personal Microsoft account
- **Expected**: Error "Access denied: Only Microgenesis employees can log in"
- **Verify**: User is not logged in

### **Scenario 4: No Employee Account**
- Try logging in with @mgenesis.com account not in database
- **Expected**: Error "No employee account found"
- **Verify**: User is not logged in

### **Scenario 5: Logout**
- Log in with SSO, then log out
- **Expected**: Tokens are cleared, user is logged out
- **Verify**: Redirected to login page, cannot access protected routes

---

## **🎯 What to Report**

After testing, report:

1. **Success**: "SSO works! I can log in with my @mgenesis.com account"
2. **Errors**: Screenshot of any error messages
3. **Logs**: Copy backend error logs if any
4. **Browser**: Which browser you tested (Chrome, Edge, Firefox)
5. **Account**: Which @mgenesis.com account you tested with

---

## **🚀 Next Steps After Testing**

Once testing is successful:
1. ✅ Mark tasks T-01 through T-06 as complete
2. ✅ Document any issues or edge cases
3. ✅ Prepare for production deployment
4. ✅ Ask Ma'am Pau to add production redirect URIs

---

**Good luck with testing! 🎉**
