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
