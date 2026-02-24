# Supabase Migration Guide

## Overview
This guide will help you migrate your Django backend database to Supabase (PostgreSQL) while maintaining your Next.js frontend.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Supabase Setup](#supabase-setup)
3. [Export Django Database](#export-django-database)
4. [Import to Supabase](#import-to-supabase)
5. [Update Backend Configuration](#update-backend-configuration)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Tools
- [ ] Supabase account (free tier available)
- [ ] PostgreSQL client (pgAdmin, DBeaver, or psql CLI)
- [ ] Access to your Django backend
- [ ] Database backup tools

### Current Setup Check
```bash
# Check your current Django database settings
# Look in your Django settings.py for DATABASES configuration
```

---

## Step 1: Supabase Setup

### 1.1 Create Supabase Project

1. **Go to Supabase**
   - Visit: https://supabase.com
   - Sign up or log in

2. **Create New Project**
   - Click "New Project"
   - Fill in details:
     - **Name**: `mgencentralhub` (or your preferred name)
     - **Database Password**: Create a strong password (SAVE THIS!)
     - **Region**: Choose closest to your users
     - **Pricing Plan**: Free tier is fine for development

3. **Wait for Setup** (takes 2-3 minutes)

### 1.2 Get Connection Details

Once your project is ready:

1. Go to **Project Settings** (gear icon)
2. Navigate to **Database** section
3. Copy these details:

```
Host: db.[your-project-ref].supabase.co
Database name: postgres
Port: 5432
User: postgres
Password: [your-password]
```

4. **Connection String** (you'll need this):
```
postgresql://postgres:[YOUR-PASSWORD]@db.[your-project-ref].supabase.co:5432/postgres
```

---

## Step 2: Export Django Database

### 2.1 Export Using Django's dumpdata

```bash
# Navigate to your Django project directory
cd path/to/django/backend

# Export all data to JSON
python manage.py dumpdata > database_backup.json

# Or export specific apps
python manage.py dumpdata auth > auth_data.json
python manage.py dumpdata your_app_name > app_data.json
```

### 2.2 Export Using PostgreSQL (if using PostgreSQL)

```bash
# If your Django is already using PostgreSQL
pg_dump -U your_username -d your_database_name -F c -b -v -f backup.dump

# Or export as SQL
pg_dump -U your_username -d your_database_name > backup.sql
```

### 2.3 Export Using SQLite (if using SQLite)

```bash
# If using SQLite, convert to SQL dump
sqlite3 db.sqlite3 .dump > backup.sql
```

---

## Step 3: Import to Supabase

### 3.1 Using Supabase SQL Editor

1. **Go to Supabase Dashboard**
   - Navigate to **SQL Editor**

2. **Create Tables**
   - Copy your Django models schema
   - Convert to PostgreSQL CREATE TABLE statements
   - Run in SQL Editor

Example:
```sql
-- Example: Create employees table
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    extension VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    contact VARCHAR(20),
    birth_date DATE,
    department_id INTEGER,
    job_title_id INTEGER,
    system_role VARCHAR(50) DEFAULT 'employee',
    status VARCHAR(20) DEFAULT 'active',
    password VARCHAR(255) NOT NULL,
    date_joined TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_employee_id ON employees(employee_id);
```

### 3.2 Using pgAdmin or DBeaver

1. **Connect to Supabase**
   - Open pgAdmin or DBeaver
   - Create new connection with Supabase credentials
   - Test connection

2. **Import Data**
   - Right-click on database
   - Choose "Restore" or "Import"
   - Select your backup file
   - Execute

### 3.3 Using psql Command Line

```bash
# Connect to Supabase
psql "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"

# Import SQL file
\i backup.sql

# Or use pg_restore for dump files
pg_restore -h db.[PROJECT-REF].supabase.co -U postgres -d postgres -v backup.dump
```

---

## Step 4: Update Django Backend Configuration

### 4.1 Install Required Packages

```bash
# Install psycopg2 for PostgreSQL
pip install psycopg2-binary

# Or use psycopg3
pip install psycopg[binary]
```

### 4.2 Update Django settings.py

```python
# settings.py

# Replace your DATABASES configuration with:
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'postgres',
        'USER': 'postgres',
        'PASSWORD': 'YOUR_SUPABASE_PASSWORD',  # From Step 1.2
        'HOST': 'db.YOUR_PROJECT_REF.supabase.co',  # From Step 1.2
        'PORT': '5432',
        'OPTIONS': {
            'sslmode': 'require',  # Supabase requires SSL
        }
    }
}

# Optional: Use environment variables (RECOMMENDED)
import os

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME', 'postgres'),
        'USER': os.getenv('DB_USER', 'postgres'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT', '5432'),
        'OPTIONS': {
            'sslmode': 'require',
        }
    }
}
```

### 4.3 Create .env File

```bash
# .env (in your Django project root)
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your_supabase_password
DB_HOST=db.your_project_ref.supabase.co
DB_PORT=5432
```

### 4.4 Update requirements.txt

```txt
# Add to requirements.txt
psycopg2-binary==2.9.9
python-dotenv==1.0.0
```

### 4.5 Install python-dotenv

```bash
pip install python-dotenv
```

### 4.6 Load Environment Variables

```python
# settings.py (at the top)
from dotenv import load_dotenv
import os

load_dotenv()  # Load .env file
```

---

## Step 5: Run Migrations

### 5.1 Test Connection

```bash
# Test database connection
python manage.py dbshell

# If successful, you'll see PostgreSQL prompt
postgres=#
```

### 5.2 Run Migrations

```bash
# Create migration files (if needed)
python manage.py makemigrations

# Apply migrations to Supabase
python manage.py migrate

# Create superuser (if needed)
python manage.py createsuperuser
```

### 5.3 Load Data (if using dumpdata)

```bash
# Load your exported data
python manage.py loaddata database_backup.json

# Or load specific fixtures
python manage.py loaddata auth_data.json
python manage.py loaddata app_data.json
```

---

## Step 6: Testing

### 6.1 Test Django Backend

```bash
# Run Django development server
python manage.py runserver

# Test endpoints
# - Visit http://localhost:8000/admin
# - Test API endpoints
# - Check if data is loading correctly
```

### 6.2 Test Frontend Connection

```bash
# In your Next.js project
npm run dev

# Test:
# - Login functionality
# - Employee management
# - Client management
# - All CRUD operations
```

### 6.3 Verify Data

1. **Check Supabase Dashboard**
   - Go to **Table Editor**
   - Verify all tables exist
   - Check row counts match your old database

2. **Run Test Queries**
```sql
-- In Supabase SQL Editor
SELECT COUNT(*) FROM employees;
SELECT COUNT(*) FROM clients;
SELECT * FROM employees LIMIT 5;
```

---

## Step 7: Enable Supabase Features (Optional)

### 7.1 Row Level Security (RLS)

```sql
-- Enable RLS on tables
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Enable read access for authenticated users" 
ON employees FOR SELECT 
TO authenticated 
USING (true);
```

### 7.2 Realtime (Optional)

```sql
-- Enable realtime for a table
ALTER PUBLICATION supabase_realtime ADD TABLE employees;
```

### 7.3 Storage (for profile pictures, etc.)

1. Go to **Storage** in Supabase Dashboard
2. Create bucket: `employee-photos`
3. Set permissions
4. Update your Django file upload settings

---

## Step 8: Update .gitignore

```bash
# Add to .gitignore
.env
*.dump
backup.sql
database_backup.json
```

---

## Troubleshooting

### Common Issues

#### 1. Connection Refused
```bash
# Check if SSL is enabled
# Add to settings.py DATABASES OPTIONS:
'OPTIONS': {
    'sslmode': 'require',
}
```

#### 2. Password Authentication Failed
- Double-check your password
- Ensure no extra spaces in .env file
- Reset password in Supabase dashboard if needed

#### 3. Migration Errors
```bash
# Reset migrations (CAREFUL - only in development)
python manage.py migrate --fake-initial

# Or drop and recreate
python manage.py migrate your_app zero
python manage.py migrate
```

#### 4. Data Import Errors
- Check for foreign key constraints
- Import tables in correct order
- Disable triggers temporarily if needed:
```sql
SET session_replication_role = 'replica';
-- Import data
SET session_replication_role = 'origin';
```

#### 5. SSL Certificate Errors
```bash
# Download Supabase SSL certificate
# Add to settings.py:
'OPTIONS': {
    'sslmode': 'require',
    'sslrootcert': '/path/to/certificate.crt',
}
```

---

## Best Practices

### 1. Backup Before Migration
```bash
# Always backup your current database
python manage.py dumpdata > pre_migration_backup.json
```

### 2. Use Environment Variables
- Never commit passwords to Git
- Use .env files
- Different .env for dev/staging/production

### 3. Test in Stages
1. Test connection
2. Test migrations
3. Test data import
4. Test application functionality

### 4. Monitor Performance
- Use Supabase Dashboard to monitor queries
- Check slow queries
- Add indexes as needed

### 5. Set Up Backups
- Enable Supabase automatic backups (paid plans)
- Or set up your own backup schedule:
```bash
# Cron job for daily backups
0 2 * * * pg_dump "postgresql://..." > backup_$(date +\%Y\%m\%d).sql
```

---

## Next Steps After Migration

1. **Update Documentation**
   - Document new connection details
   - Update team wiki/docs

2. **Update CI/CD**
   - Update deployment scripts
   - Update environment variables in hosting platform

3. **Monitor**
   - Set up error tracking
   - Monitor database performance
   - Set up alerts

4. **Optimize**
   - Add database indexes
   - Optimize slow queries
   - Enable connection pooling

---

## Useful Supabase Features

### 1. Database Webhooks
- Trigger functions on database changes
- Send notifications
- Sync data

### 2. Edge Functions
- Serverless functions
- Can replace some Django views
- Written in TypeScript/JavaScript

### 3. Auth Integration
- Built-in authentication
- Can replace Django auth (optional)
- Social login support

### 4. Realtime Subscriptions
- Listen to database changes
- Update UI in real-time
- WebSocket support

---

## Resources

- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Django PostgreSQL**: https://docs.djangoproject.com/en/stable/ref/databases/#postgresql-notes
- **Supabase Discord**: https://discord.supabase.com

---

## Support

If you encounter issues:
1. Check Supabase Dashboard logs
2. Check Django logs
3. Review this guide's troubleshooting section
4. Contact Supabase support (support@supabase.io)

---

## Summary Checklist

- [ ] Created Supabase project
- [ ] Exported Django database
- [ ] Created tables in Supabase
- [ ] Imported data to Supabase
- [ ] Updated Django settings.py
- [ ] Created .env file
- [ ] Installed required packages
- [ ] Ran migrations
- [ ] Tested connection
- [ ] Tested all functionality
- [ ] Updated .gitignore
- [ ] Documented changes
- [ ] Set up backups

---

**Good luck with your migration! 🚀**
