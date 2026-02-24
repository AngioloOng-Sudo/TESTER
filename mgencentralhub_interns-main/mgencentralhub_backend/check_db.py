import sqlite3
import sys

# Connect to the database
conn = sqlite3.connect('db.sqlite3')
cursor = conn.cursor()

# Get table info
cursor.execute('PRAGMA table_info(accounts_employee)')
columns = cursor.fetchall()

print("=" * 80)
print("ACCOUNTS_EMPLOYEE TABLE STRUCTURE")
print("=" * 80)
print(f"{'ID':<5} {'Column Name':<30} {'Type':<20} {'Nullable':<10}")
print("-" * 80)

for col in columns:
    col_id = col[0]
    col_name = col[1]
    col_type = col[2]
    nullable = "YES" if col[3] == 0 else "NO"
    print(f"{col_id:<5} {col_name:<30} {col_type:<20} {nullable:<10}")

print("=" * 80)

# Check if profile_picture column exists
profile_pic_exists = any(col[1] == 'profile_picture' for col in columns)
print(f"\n✓ profile_picture column exists: {profile_pic_exists}")

if profile_pic_exists:
    # Get a sample record to see if there's data
    cursor.execute('SELECT id, email, first_name, last_name, profile_picture FROM accounts_employee LIMIT 3')
    records = cursor.fetchall()
    print(f"\nSample records (showing first 3):")
    print("-" * 80)
    for rec in records:
        print(f"ID: {rec[0]}, Email: {rec[1]}, Name: {rec[2]} {rec[3]}, Profile Pic: {rec[4]}")

conn.close()
