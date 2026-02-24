#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Test script to diagnose backend endpoint issues"""
import os
import sys
import django

# Force UTF-8 encoding for Windows
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from inventory.models import App
from inventory.views import get_accessible_apps
from notifications.models import Notification

User = get_user_model()

print("=" * 60)
print("BACKEND DIAGNOSTIC TEST")
print("=" * 60)

# Test 1: Check database connection
print("\n1. DATABASE CONNECTION")
try:
    user_count = User.objects.count()
    print(f"   [OK] Total Users: {user_count}")
except Exception as e:
    print(f"   [ERROR] Database Error: {e}")

# Test 2: Check Apps
print("\n2. APPS TABLE")
try:
    app_count = App.objects.count()
    print(f"   [OK] Total Apps: {app_count}")
    if app_count > 0:
        first_app = App.objects.first()
        print(f"   [OK] First App: {first_app.app_name}")
except Exception as e:
    print(f"   [ERROR] Apps Error: {e}")

# Test 3: Check User
print("\n3. USER CHECK")
try:
    user = User.objects.first()
    if user:
        print(f"   [OK] First User: {user}")
        print(f"   [OK] User Type: {user.__class__.__name__}")
        print(f"   [OK] Email: {user.email}")
        print(f"   [OK] System Role: {getattr(user, 'system_role', 'N/A')}")
        print(f"   [OK] Has Department: {hasattr(user, 'department')}")
        if hasattr(user, 'department'):
            print(f"   [OK] Department: {user.department}")
    else:
        print("   [ERROR] No users found")
except Exception as e:
    print(f"   [ERROR] User Error: {e}")

# Test 4: Check get_accessible_apps function
print("\n4. GET_ACCESSIBLE_APPS FUNCTION")
try:
    user = User.objects.first()
    if user:
        apps = get_accessible_apps(user)
        print(f"   [OK] Accessible Apps Count: {apps.count()}")
        for app in apps[:3]:
            print(f"      - {app.app_name}")
except Exception as e:
    print(f"   [ERROR] get_accessible_apps Error: {e}")
    import traceback
    traceback.print_exc()

# Test 5: Check Notifications
print("\n5. NOTIFICATIONS TABLE")
try:
    notif_count = Notification.objects.count()
    print(f"   [OK] Total Notifications: {notif_count}")
    user = User.objects.first()
    if user:
        user_notifs = Notification.objects.filter(user=user).count()
        print(f"   [OK] User Notifications: {user_notifs}")
except Exception as e:
    print(f"   [ERROR] Notifications Error: {e}")

print("\n" + "=" * 60)
print("TEST COMPLETE")
print("=" * 60)
