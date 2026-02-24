import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')
django.setup()

from accounts.models import Department, Role, JobTitle

def init_data():
    depts = [
        ("Information Technology", "it"),
        ("Human Resources", "hr"),
        ("Finance", "finance"),
        ("Marketing", "marketing"),
        ("Sales", "sales"),
    ]
    for name, slug in depts:
        obj, created = Department.objects.get_or_create(name=name)
        obj.slug = slug
        obj.save()
        print(f"Dept: {name} ({slug}) - {'Created' if created else 'Updated'}")

    roles = [
        ("Administrator", "admin"),
        ("Manager", "manager"),
        ("Team Lead", "team-lead"),
        ("Employee", "employee"),
        ("Regular Employee", "regular-employee"),
        ("IT Support", "it-support"),
        ("Developer", "developer"),
        ("Designer", "designer"),
    ]
    for name, slug in roles:
        obj, created = Role.objects.get_or_create(name=name)
        obj.slug = slug
        obj.save()
        print(f"Role: {name} ({slug}) - {'Created' if created else 'Updated'}")

if __name__ == "__main__":
    init_data()
