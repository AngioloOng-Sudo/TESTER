# 🚀 Microgenesis Central Hub  
## Full-Stack Project Setup & Development Guide

Welcome to the **Microgenesis Central Hub** project.  
This repository contains the centralized full-stack platform used to manage systems, users, services, and internal tools across **Microgenesis**.

This README follows the official **Intern Setup Guide** and serves as the primary onboarding and development reference for contributors.

---

## 📌 Table of Contents

- 🚨 Production Readiness & Security Warnings  
- 🧠 System Overview  
- 🧰 Required Tools  
- ⚙️ Project Setup  
  - 🖥️ Frontend Setup  
  - 🗄️ Backend Setup  
- ▶️ Running the System  
- 🌿 Git Workflow  
- 🛠️ Troubleshooting  
- 📏 Development Best Practices  
- 👥 Team Lineup & Roles  

---

## 🚨 1. Production Readiness & Security Warnings

⚠️ **These are critical and must be read before development or deployment.**

### 🔒 JWT Security Warning

The current JWT configuration uses **extended expiration times** for development convenience.

👉 Before staging or production, significantly reduce token lifetimes:

- Access token: ~10 minutes  
- Refresh token: ~1 day  

Failure to do so introduces serious security risks.

---

### 🧹 Code Cleanup Requirement

The codebase currently contains:

- Hard-coded values  
- Frontend development data  
- Temporary logic and test structures  

👉 These must be reviewed, externalized, or removed before production deployment to ensure **security, maintainability, and scalability.**

---

## 🧠 2. System Overview

### 🔧 Technology Stack

- **Frontend:** Next.js (React, TypeScript, Tailwind CSS, shadcn/ui)  
- **Backend:** Django REST Framework  
- **Database:** Supabase PostgreSQL  
- **Authentication:** JWT  
- **Version Control:** GitHub  

---

### 🏗️ High-Level Architecture

```
Next.js Client
     │
     │ REST API
     │
Django Backend
     │
Supabase PostgreSQL
```

---

## 🧰 3. Required Tools

Ensure the following tools are installed before setup:

- Git  
- Node.js 18+  
- Python 3.10+  
- VS Code (recommended)  
- GitHub account access  

### ⭐ Optional but Recommended

- GitHub Desktop  
- Postman / Insomnia  

---

## ⚙️ 4. Project Setup

### 🖥️ A. Frontend Setup (Next.js)

From the project root directory:

```bash
npm install
```

If required by the current build:

```bash
npm install react-datepicker
```

#### 🔐 Create Environment File

Create a file in the project root:

```
.env.local
```

Add:

```env
GEMINI_API_KEY=ASK_PROJECT_LEAD
```

⚠️ **Never commit `.env.local`**  
⚠️ **Never expose API keys publicly**

---

### 🗄️ B. Backend Setup (Django)

Navigate to the backend directory:

```bash
cd mgencentralhub_backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it:

**Windows**
```bash
venv\Scripts\activate
```

**Mac / Linux**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

#### 🔐 Create Backend Environment File

Inside:

```
mgencentralhub_backend/.env
```

Add:

```env
DB_NAME=postgres
DB_USER=postgres.boudiebvmljezytdwjfo
DB_PASSWORD=ASK_PROJECT_LEAD
DB_HOST=aws-1-ap-southeast-2.pooler.supabase.com
DB_PORT=5432
```

⚠️ **Never commit this file**

Run migrations:

```bash
python manage.py migrate
```

Optional (only if instructed):

```bash
python manage.py loaddata accounts/fixtures/initial_setup.json
```

---

## ▶️ 5. Running the System

Open **two terminals.**

### Terminal 1 – Backend

```bash
cd mgencentralhub_backend
venv\Scripts\activate
python manage.py runserver
```

Backend runs at:

```
http://127.0.0.1:8000
```

---

### Terminal 2 – Frontend

```bash
npm run dev
```

Frontend runs at:

```
http://localhost:3000
```

---

## 🌿 6. Git Workflow

⚠️ **Never work directly on `main`.**

Before working:

```bash
git pull origin main
git checkout -b feature/your-feature-name
```

After coding:

```bash
git add .
git commit -m "Clear description of changes"
git push
```

Then:

- Open GitHub  
- Create a Pull Request  
- Wait for review and approval  

Sync after merge:

```bash
git checkout main
git pull
git checkout your_branch_name
git merge main
```

---

## 🛠️ 7. Troubleshooting

### Missing backend modules
```bash
pip install -r requirements.txt
```

### Missing frontend packages
```bash
npm install
```

### Port already in use

**Windows**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Mac / Linux**
```bash
lsof -ti:3000 | xargs kill -9
```

### Database connection error

- Ensure `.env` exists  
- Verify credentials  
- Confirm internet connection  
- Check Supabase service status  

---

## 📏 8. Development Best Practices

- Always pull before coding  
- Always use feature branches  
- Never commit secrets  
- Test before pushing  
- Keep commits clean and descriptive  
- Be cautious with the shared database  
- Document complex logic  

---

## 👥 9. Team Lineup & Roles

### 🔹 Current Core Team

**Ayer Khali Abrio** (@ayerkhalix)  
Full Stack Developer · Main Developer · Database Engineer · Repository Owner  

**Prince Barachiel Malonzo** (@malonzo-prince)  
Front End Developer · Project Manager · Quality Assurance

**Jerwin Masagca** (@jerwinmasagca)  
Full Stack Developer · Database Engineer · Database Admin

---

### 🧪 Quality Assurance (QA)

**Joshua Cardona** (@joshuacardona)  
Quality Assurance · Project Manager  

**Mark Angelo Oyales** (@Makkuuu21)  
Quality Assurance  

---

### 🕘 Previous Contributors

**Elis Rian Nuevas** (@ellrn)  
Full Stack Developer · Main Developer · Repository Owner  

**Gian Felix Rubinos** (@gian0123)  
Backend Developer · Database Administrator  

**Jazael Remuel Perez** (@perezjazaelr-dev)  
Frontend Developer  

---

### 🔹 Minor Enhancements

**Timothy Zach Pasion** (@TZMP-ui)  
Frontend Developer  

---


🙏 We acknowledge and appreciate all contributors who helped shape the **Microgenesis Central Hub.**

---

## 🎉 You’re All Set

Welcome to the **Microgenesis Central Hub** development team.  
**Build clean. Commit responsibly. Secure everything.** 🚀
