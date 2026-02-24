# Complete Django to Supabase Migration - Step-by-Step Guide

## 📋 Overview

This document details the complete process of migrating a Django application from SQLite to Supabase PostgreSQL, including all commands, code changes, and troubleshooting steps.

**Project:** MGencentralhub
**Date:** January 13, 2026
**Migration Type:** SQLite → Supabase PostgreSQL

---

## 🎯 What We Accomplished

- ✅ Created Supabase project
- ✅ Configured Django to connect to Supabase
- ✅ Migrated database schema (all tables)
- ✅ Migrated all existing data (95 records)
- ✅ Tested and verified connection
- ✅ Application now fully cloud-based

---

## 📝 Step-by-Step Process

### **STEP 1: Create Supabase Project**

#### 1.1 Sign Up / Login to Supabase
- Go to: https://supabase.com
- Sign up or log in with your account

#### 1.2 Create New Project
1. Click **"New Project"**
2. Fill in project details:
   - **Name:** `Mgencentralhub` (or your preferred name)
   - **Database Password:** `!nternsDISD@2025-11` (SAVE THIS!)
   - **Region:** `Southeast Asia (Singapore)` (closest to users)
   - **Pricing Plan:** Free tier

3. Click **"Create new project"**
4. Wait 2-3 minutes for setup to complete

#### 1.3 Get Connection Details

**Important:** Use **Session Pooler** instead of Direct Connection!

1. Go to **Project Settings** → **Database**
2. Click **"Connect"** button
3. Select **"Session pooler"** from the dropdown
4. Copy these details:

```
Host:     aws-1-ap-southeast-2.pooler.supabase.com
Port:     5432
Database: postgres
User:     postgres.boudiebvmljezytdwjfo
Password: !nternsDISD@2025-11
```

**Why Session Pooler?**
- Direct connection has IPv4 compatibility issues
- Session pooler works better with corporate networks
- More reliable for development environments

---

### **STEP 2: Install Required Python Packages**

Navigate to your Django backend directory:

```bash
cd c:\Users\itsddev.intern5\Documents\GitHub\mgencentralhub_interns\mgencentralhub_backend
```

Install required packages:

```bash
pip install psycopg2-binary python-dotenv
```

**Packages Installed:**
- `psycopg2-binary==2.9.11` - PostgreSQL adapter for Python
- `python-dotenv==1.2.1` - Load environment variables from .env file

---

### **STEP 3: Create .env File**

Create a file named `.env` in your Django project root (same directory as `manage.py`):

**File:** `mgencentralhub_backend/.env`

```bash
DB_NAME=postgres
DB_USER=postgres.houdjebmliezvtdwjfo
DB_PASSWORD=!nternsDISD@2025-11
DB_HOST=aws-1-ap-southeast-2.pooler.supabase.com
DB_PORT=5432
```

**Important Notes:**
- File must be named exactly `.env` (with the dot at the beginning)
- No quotes around values
- No spaces around the `=` sign
- Use Session Pooler hostname, not Direct Connection hostname

---

### **STEP 4: Update Django settings.py**

**File:** `mgencentralhub_backend/mgencentralhub_backend/settings.py`

#### 4.1 Add Imports at the Top

```python
from pathlib import Path
from datetime import timedelta
import os  ### ADDED: Required for MEDIA_ROOT ###
from dotenv import load_dotenv  ### ADDED: Load environment variables from .env file ###

# Load environment variables from .env file
load_dotenv()
```

#### 4.2 Replace DATABASES Configuration

**OLD (SQLite):**
```python
# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

**NEW (Supabase PostgreSQL):**
```python
# Database - Supabase PostgreSQL Configuration
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME', 'postgres'),
        'USER': os.getenv('DB_USER', 'postgres'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT', '5432'),
        'OPTIONS': {
            'sslmode': 'require',  # Supabase requires SSL
        }
    }
}
```

**Key Changes:**
- Changed `ENGINE` from `sqlite3` to `postgresql`
- Added connection parameters from environment variables
- Added `sslmode: require` for Supabase SSL requirement

---

### **STEP 5: Update .gitignore**

Add these lines to your `.gitignore` file:

```
# Environment variables
.env
*.env

# Database backups
*.json
*.sql
*.dump

# Supabase credentials
SUPABASE_CONNECTION_DETAILS.md
```

**Why?**
- Prevents committing sensitive credentials to Git
- Keeps database backups out of version control

---

### **STEP 6: Test Database Connection**

Test if Django can connect to Supabase:

```bash
python manage.py check --database default
```

**Expected Output:**
```
System check identified no issues (0 silenced).
```

**If you get errors:**
- Check `.env` file for typos
- Verify hostname is the Session Pooler hostname
- Ensure you're connected to internet (not blocked by firewall)

---

### **STEP 7: Run Migrations (Create Tables)**

Create all database tables in Supabase:

```bash
python manage.py migrate
```

**Expected Output:**
```
Operations to perform:
  Apply all migrations: accounts, admin, auth, contenttypes, inventory, notifications, sessions
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying contenttypes.0002_remove_content_type_name... OK
  Applying auth.0001_initial... OK
  ...
  Applying sessions.0001_initial... OK
```

**What This Does:**
- Creates all database tables in Supabase
- Sets up relationships and constraints
- Creates indexes
- **Does NOT copy data** (tables are empty at this point)

**Tables Created:**
- `accounts_employee` - Employee data
- `accounts_client` - Client data
- `inventory_app` - System/App data
- `inventory_favoriteapp` - Favorite apps
- `notifications_notification` - Notifications
- Plus Django default tables (auth, sessions, etc.)

---

### **STEP 8: Export Data from SQLite**

Create a script to export data from your old SQLite database.

**File:** `mgencentralhub_backend/export_sqlite_data.py`

```python
"""
Script to export data from SQLite database
"""
import os
import django
import sys

# Set up Django environment with SQLite
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')

# Temporarily override database to use SQLite
from django.conf import settings
settings.DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': 'db.sqlite3',
    }
}

django.setup()

# Now run dumpdata
from django.core.management import call_command

print("Exporting data from SQLite...")
with open('sqlite_data_backup.json', 'w') as f:
    call_command('dumpdata', 
                 '--exclude', 'auth.permission',
                 '--exclude', 'contenttypes',
                 '--exclude', 'admin.logentry',
                 '--exclude', 'sessions.session',
                 stdout=f,
                 indent=2)

print("Data exported to sqlite_data_backup.json")
```

Run the export script:

```bash
python export_sqlite_data.py
```

**Expected Output:**
```
Exporting data from SQLite...
Data exported to sqlite_data_backup.json
```

**What This Does:**
- Connects to your old SQLite database
- Exports all data to JSON format
- Excludes system tables (permissions, sessions, etc.)
- Creates `sqlite_data_backup.json` file

**Why This Script?**
- Django's `dumpdata` command uses the current database connection
- We need to temporarily switch to SQLite to export from it
- This script overrides the database setting temporarily

---

### **STEP 9: Import Data to Supabase**

Load the exported data into Supabase:

```bash
python manage.py loaddata sqlite_data_backup.json
```

**Expected Output:**
```
Installed 95 object(s) from 1 fixture(s)
```

**What This Does:**
- Reads data from `sqlite_data_backup.json`
- Inserts all records into Supabase PostgreSQL
- Maintains relationships and foreign keys
- Preserves all data integrity

**Data Migrated:**
- 95 total objects including:
  - Employees (with passwords, profiles, etc.)
  - Clients
  - Apps/Systems
  - Notifications
  - User groups and permissions
  - All other application data

---

### **STEP 10: Verify Migration**

#### 10.1 Check Supabase Dashboard

1. Go to **Supabase Dashboard**
2. Navigate to **Table Editor**
3. You should see all tables with data:
   - `accounts_employee` - Should have employee records
   - `accounts_client` - Should have client records
   - `inventory_app` - Should have app/system records
   - etc.

#### 10.2 Test Django Admin

```bash
python manage.py runserver
```

Visit: `http://localhost:8000/admin`

- Login with your admin credentials
- Verify you can see all data
- Try creating a new record
- Check Supabase Table Editor to confirm it appears

#### 10.3 Test Your Application

```bash
# Start Django backend
python manage.py runserver

# In another terminal, start Next.js frontend
cd c:\Users\itsddev.intern5\Documents\GitHub\mgencentralhub_interns
npm run dev
```

Test these features:
- ✅ Login
- ✅ View employees
- ✅ Add new employee
- ✅ View clients
- ✅ View systems/apps
- ✅ Notifications

All data should now be stored in Supabase!

---

## 🔧 Troubleshooting

### Issue 1: "could not translate host name"

**Error:**
```
psycopg2.OperationalError: could not translate host name "db.boudiebvmljezytdwjfo.supabase.co" to address
```

**Solution:**
- Use **Session Pooler** instead of Direct Connection
- Hostname should be: `aws-1-ap-southeast-2.pooler.supabase.com`
- User should include project ID: `postgres.boudiebvmljezytdwjfo`

### Issue 2: Corporate Network Blocking

**Symptoms:**
- Connection timeouts
- DNS resolution fails
- Ping fails

**Solutions:**
1. Use mobile hotspot for testing
2. Contact IT to whitelist `*.supabase.com`
3. Use Session Pooler (more compatible)
4. Ask IT to allow ports 5432 and 6543

### Issue 3: Password Authentication Failed

**Solution:**
- Double-check password in `.env` file
- Ensure no extra spaces
- Special characters like `!` and `@` are allowed
- If needed, reset password in Supabase Dashboard

### Issue 4: SSL Connection Error

**Error:**
```
SSL connection has been closed unexpectedly
```

**Solution:**
- Ensure `'sslmode': 'require'` is in DATABASES OPTIONS
- Check if firewall is blocking SSL connections

### Issue 5: Data Not Appearing

**Symptoms:**
- Tables exist but are empty
- Old data not visible

**Solution:**
- Make sure you ran `python manage.py loaddata sqlite_data_backup.json`
- Check if export script ran successfully
- Verify `sqlite_data_backup.json` file exists and has content

---

## 📊 Migration Summary

### What Changed

| Aspect | Before (SQLite) | After (Supabase) |
|--------|----------------|------------------|
| **Database** | Local file (`db.sqlite3`) | Cloud PostgreSQL |
| **Location** | Your computer | Supabase cloud |
| **Access** | Local only | Internet access |
| **Scalability** | Limited | High |
| **Backups** | Manual | Automatic |
| **Collaboration** | Difficult | Easy |
| **Cost** | Free | Free tier |

### Files Modified

1. **Created:**
   - `mgencentralhub_backend/.env` - Database credentials
   - `mgencentralhub_backend/export_sqlite_data.py` - Export script
   - `sqlite_data_backup.json` - Data backup

2. **Modified:**
   - `mgencentralhub_backend/mgencentralhub_backend/settings.py` - Database config
   - `.gitignore` - Added .env and backups

3. **Installed:**
   - `psycopg2-binary==2.9.11`
   - `python-dotenv==1.2.1`

### Commands Used

```bash
# 1. Install packages
pip install psycopg2-binary python-dotenv

# 2. Test connection
python manage.py check --database default

# 3. Create tables
python manage.py migrate

# 4. Export data from SQLite
python export_sqlite_data.py

# 5. Import data to Supabase
python manage.py loaddata sqlite_data_backup.json

# 6. Test application
python manage.py runserver
```

---

## 🎯 Key Learnings

### 1. Session Pooler vs Direct Connection

**Direct Connection:**
- ❌ IPv4 compatibility issues
- ❌ Blocked by some corporate networks
- ❌ DNS resolution problems
- ✅ Slightly lower latency

**Session Pooler:**
- ✅ Better network compatibility
- ✅ Works with IPv4 and IPv6
- ✅ More reliable for development
- ✅ Recommended for most use cases

**Recommendation:** Always use Session Pooler unless you have specific requirements.

### 2. Environment Variables

**Why use .env files?**
- ✅ Security - Credentials not in code
- ✅ Flexibility - Easy to change environments
- ✅ Team collaboration - Each developer has own .env
- ✅ Deployment - Different credentials for dev/staging/prod

### 3. Data Migration Strategy

**Two-Step Process:**
1. **Migrate Schema** (`python manage.py migrate`)
   - Creates table structure
   - Sets up relationships
   - Creates indexes

2. **Migrate Data** (`python manage.py loaddata`)
   - Copies actual records
   - Preserves relationships
   - Maintains data integrity

**Why separate?**
- Allows schema changes before data import
- Easier to troubleshoot
- Can test with empty tables first

---

## 🚀 Next Steps

### 1. Update requirements.txt

Add to your `requirements.txt`:

```txt
psycopg2-binary==2.9.11
python-dotenv==1.2.1
```

### 2. Set Up Backups

**Automatic Backups (Supabase Pro):**
- Daily automatic backups
- Point-in-time recovery
- Costs $25/month

**Manual Backups (Free):**
```bash
# Export data regularly
python manage.py dumpdata > backup_$(date +%Y%m%d).json
```

### 3. Environment-Specific Settings

Create different `.env` files:

- `.env.development` - Local development
- `.env.staging` - Staging server
- `.env.production` - Production server

Load based on environment:
```python
import os
from dotenv import load_dotenv

env = os.getenv('ENVIRONMENT', 'development')
load_dotenv(f'.env.{env}')
```

### 4. Enable Supabase Features

**Row Level Security (RLS):**
```sql
-- Enable RLS on tables
ALTER TABLE accounts_employee ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own data" 
ON accounts_employee FOR SELECT 
USING (auth.uid() = id);
```

**Realtime:**
```sql
-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications_notification;
```

**Storage:**
- Set up bucket for profile pictures
- Configure access policies
- Update Django to use Supabase Storage

### 5. Monitor Performance

**Supabase Dashboard:**
- Database size
- Query performance
- Connection count
- Slow queries

**Django Debug Toolbar:**
```bash
pip install django-debug-toolbar
```

Add to `INSTALLED_APPS` to see database queries.

---

## 📚 Resources

### Official Documentation
- **Supabase Docs:** https://supabase.com/docs
- **Django PostgreSQL:** https://docs.djangoproject.com/en/stable/ref/databases/#postgresql-notes
- **psycopg2 Docs:** https://www.psycopg.org/docs/

### Useful Links
- **Supabase Dashboard:** https://supabase.com/dashboard
- **Supabase Discord:** https://discord.supabase.com
- **Django Forum:** https://forum.djangoproject.com

### Support
- **Supabase Support:** support@supabase.io
- **Community:** Supabase Discord server

---

## ✅ Final Checklist

- [x] Created Supabase project
- [x] Got connection details (Session Pooler)
- [x] Installed psycopg2-binary and python-dotenv
- [x] Created .env file with credentials
- [x] Updated settings.py with PostgreSQL config
- [x] Added .env to .gitignore
- [x] Tested database connection
- [x] Ran migrations (created tables)
- [x] Exported data from SQLite
- [x] Imported data to Supabase
- [x] Verified data in Supabase Dashboard
- [x] Tested application functionality
- [x] Documented the process

---

## 🎉 Success!

Your Django application is now fully migrated to Supabase PostgreSQL!

**Benefits Achieved:**
- ☁️ Cloud-based database
- 🔒 Secure SSL connections
- 📈 Scalable infrastructure
- 🔄 Automatic backups (Pro plan)
- 🌍 Global accessibility
- 👥 Team collaboration ready

**What's Next:**
- Continue development with cloud database
- All new data automatically saved to Supabase
- Can access from anywhere with internet
- Ready for production deployment

---

**Migration Date:** January 13, 2026
**Migrated By:** Jerwin (with Antigravity AI Assistant)
**Status:** ✅ Complete and Verified
**Records Migrated:** 95 objects
**Downtime:** 0 (development environment)
