import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')
django.setup()

from accounts.models import Department, Role, JobTitle

print("--- Departments ---")
for d in Department.objects.all():
    print(f"ID: {d.id} | Name: '{d.name}' | Slug: '{d.slug}'")

print("\n--- Roles ---")
for r in Role.objects.all():
    print(f"ID: {r.id} | Name: '{r.name}' | Slug: '{r.slug}'")

print("\n--- Job Titles ---")
for j in JobTitle.objects.all():
    print(f"ID: {j.id} | Name: '{j.name}' | Slug: '{j.slug}'")
