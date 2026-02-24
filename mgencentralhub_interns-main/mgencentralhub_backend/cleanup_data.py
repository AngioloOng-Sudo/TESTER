import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mgencentralhub_backend.settings')
django.setup()

from accounts.models import Department, Role, JobTitle, Employee
from inventory.models import App, AppAccessPolicy
from django.utils.text import slugify

def cleanup():
    print("--- Merging Duplicate Departments ---")
    # Mapping of "Wrong/Old Name" -> "Correct/Target Name"
    dept_map = {
        "IT": "Information Technology",
        "Information Tech": "Information Technology",
        "Info Tech": "Information Technology",
        "INFOTECH": "Information Technology",
        "Human Resource": "Human Resources",
        "HR": "Human Resources",
        "HRD": "Human Resources",
    }
    
    for old_name, target_name in dept_map.items():
        if old_name.lower() == target_name.lower():
            continue
            
        try:
            old_depts = Department.objects.filter(name__iexact=old_name)
            target_dept, created = Department.objects.get_or_create(name=target_name)
            
            for old_dept in old_depts:
                if old_dept.id == target_dept.id:
                    continue
                    
                # Reassign employees
                emps = Employee.objects.filter(department=old_dept)
                if emps.exists():
                    print(f"Moving {emps.count()} employees from '{old_dept.name}' to '{target_name}'")
                    emps.update(department=target_dept)
                
                # Reassign policies
                policies = AppAccessPolicy.objects.filter(department=old_dept)
                if policies.exists():
                    print(f"Moving {policies.count()} access policies from '{old_dept.name}' to '{target_name}'")
                    policies.update(department=target_dept)
                
                old_dept.delete()
                print(f"Deleted duplicate department: '{old_dept.name}'")
        except Exception as e:
            print(f"Error merging '{old_name}': {e}")

    # Standardize slugs for all Departments
    standard_slugs = {
        "Information Technology": "it",
        "Human Resources": "hr",
        "Finance": "finance",
        "Marketing": "marketing",
        "Sales": "sales",
        "Operations": "operations",
        "Engineering": "engineering",
        "Administration": "admin",
    }
    
    for dept in Department.objects.all():
        slug = standard_slugs.get(dept.name)
        if not slug:
            slug = slugify(dept.name)
        
        # Check if slug is unique
        if Department.objects.filter(slug=slug).exclude(id=dept.id).exists():
            slug = f"{slug}-{dept.id}"
            
        dept.slug = slug
        dept.save()
        print(f"Dept: '{dept.name}' -> Slug: '{dept.slug}'")

    print("\n--- Cleaning up Job Titles ---")
    for job in JobTitle.objects.all():
        job.slug = slugify(job.name)
        # Handle duplicate slugs for different job names if any
        if JobTitle.objects.filter(slug=job.slug).exclude(id=job.id).exists():
            job.slug = f"{job.slug}-{job.id}"
        job.save()
        print(f"Job: '{job.name}' -> Slug: '{job.slug}'")

    print("\n--- Cleaning up Roles ---")
    # Keep only the essential organizational roles
    roles_to_keep = ["admin", "manager", "team-lead", "employee"]
    for role in Role.objects.all():
        if role.slug not in roles_to_keep:
            print(f"Removing redundant role: '{role.name}' ({role.slug})")
            role.delete()
        else:
            print(f"Keeping role: '{role.name}'")

    print("\n--- Data Cleanup Complete ---")

if __name__ == "__main__":
    cleanup()
