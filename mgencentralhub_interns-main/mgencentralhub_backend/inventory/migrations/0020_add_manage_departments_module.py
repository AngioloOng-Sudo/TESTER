from django.db import migrations


def create_manage_departments_module(apps, schema_editor):
    SystemModule = apps.get_model('inventory', 'SystemModule')
    SystemModule.objects.get_or_create(
        code='manage_departments',
        defaults={
            'name': 'Manage Departments',
            'description': 'Admin module for managing employee departments',
            'module_type': 'admin',
            'is_active': True,
            'icon_name': 'Building2',
            'color': 'bg-blue-500',
            'category': 'Administration',
            'client_route': '',
            'admin_route': '/admin/department-management',
            'api_prefix': '/api/auth/departments/',
        },
    )


def remove_manage_departments_module(apps, schema_editor):
    SystemModule = apps.get_model('inventory', 'SystemModule')
    SystemModule.objects.filter(code='manage_departments').delete()


class Migration(migrations.Migration):

    dependencies = [
        ('inventory', '0019_alter_app_allowed_departments_and_more'),
    ]

    operations = [
        migrations.RunPython(create_manage_departments_module, remove_manage_departments_module),
    ]
