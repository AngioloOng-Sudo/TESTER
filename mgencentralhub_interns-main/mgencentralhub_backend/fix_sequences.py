import os
import django
from django.db import connection
import io

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')
django.setup()

def fix_sequences():
    print("Generating sequence reset SQL...")
    from django.core.management import call_command
    
    output = io.StringIO()
    call_command('sqlsequencereset', 'accounts', 'inventory', 'notifications', 'admin', 'auth', 'contenttypes', 'sessions', stdout=output)
    sql = output.getvalue()
    
    if not sql:
        print("No sequences to reset.")
        return

    print("Executing SQL to reset sequences...")
    with connection.cursor() as cursor:
        cursor.execute(sql)
    
    print("Sequences reset successfully!")

if __name__ == "__main__":
    fix_sequences()
