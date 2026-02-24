



import os
import sys
import django

# Set up Django environment
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.append(BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')
django.setup()

from django.db import connection

def check_table(table_name):
    print(f"\nStructure of {table_name}:")
    with connection.cursor() as cursor:
        # This works for both SQLite and PostgreSQL (different queries but Django handles some abstraction or we can use raw)
        if connection.vendor == 'postgresql':
            cursor.execute(f"""
                SELECT column_name, data_type, is_nullable
                FROM information_schema.columns
                WHERE table_name = '{table_name}'
                ORDER BY ordinal_position;
            """)
        else:
            cursor.execute(f"PRAGMA table_info({table_name})")
        
        columns = cursor.fetchall()
        for col in columns:
            print(col)

tables = [
    'marketplace_product',
    'marketplace_cart',
    'marketplace_cartitem',
    'marketplace_order',
    'marketplace_orderitem',
    'marketplace_orderaddress',
    'marketplace_savedaddress',
    'marketplace_savedpaymentmethod'
]

for table in tables:
    try:
        check_table(table)
    except Exception as e:
        print(f"Error checking {table}: {e}")