# 🚀 Microsoft SSO - Quick Reference Card

## 📞 Contact Ma'am Pau

**Subject**: Azure AD Redirect URI Update for Central Hub SSO

**Message**: 
> Hi Ma'am Pau! I've completed the Microsoft SSO implementation. Could you please add these redirect URIs to the centralhub-sso app in Azure Portal?
> 
> 1. `http://localhost:3000/auth/callback`
> 2. `http://localhost:8000/api/auth/microsoft/callback`
> 
> Location: Azure Portal → App registrations → centralhub-sso → Authentication → Add URI
> 
> Thank you!

---

## 🧪 Quick Test (After Redirect URI Update)

```bash
# Terminal 1 - Backend
cd mgencentralhub_backend
python manage.py runserver

# Terminal 2 - Frontend  
cd ..
npm run dev

# Browser
# Go to: http://localhost:3000/loginPage
# Click: Microsoft button
# Login with: your@mgenesis.com account
# Should redirect to dashboard!
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `MICROSOFT_SSO_SUMMARY.md` | Quick overview |
| `MICROSOFT_SSO_IMPLEMENTATION.md` | Full technical docs |
| `MICROSOFT_SSO_TESTING_GUIDE.md` | How to test |
| `REDIRECT_URI_UPDATE_REQUEST.md` | Request for Ma'am Pau |
| `MICROSOFT_SSO_CHECKLIST.md` | Task checklist |

---

## 🔑 Azure AD Credentials

```env
Client ID: 8c191d94-d159-4127-898f-97579713adc0
Tenant ID: ff98a933-307d-4722-ad9d-be07aa927128
Secret: yZ78Q~b2ddvkliY6cnkpjA3A3xpurfILBK5qnbet
```
*(Already in `.env` file)*

---

## 🌐 API Endpoints

```
GET  /api/auth/microsoft/login/     - Start SSO
POST /api/auth/microsoft/callback/  - Handle callback
GET  /api/auth/microsoft/config/    - Get config
```

---

## 🔄 Authentication Flow

```
Login Page → Backend → Microsoft → Callback → Dashboard
```

---

## ✅ What's Done

- [x] T-01: Azure AD app setup
- [x] T-02: Backend implementation
- [x] T-03: Tenant restriction
- [x] T-04: Employee linking
- [x] T-05: Frontend button
- [x] T-06: Session management

---

## ⏳ What's Pending

- [ ] Ma'am Pau adds redirect URIs
- [ ] Test SSO flow
- [ ] Mark tasks complete

---

## 🐛 Common Issues

| Error | Solution |
|-------|----------|
| redirect_uri_mismatch | Ask Ma'am Pau to add redirect URI |
| No employee account | Add your email to Employee database |
| Access denied | Use @mgenesis.com account |

---

## 📊 Stats

- **Files Created**: 11
- **Files Modified**: 6
- **Lines of Code**: ~494
- **Time**: ~2 hours
- **Status**: 95% complete

---

## 🎯 Next Step

**Send the redirect URI request to Ma'am Pau!**

---

*Quick Reference - January 29, 2026*
