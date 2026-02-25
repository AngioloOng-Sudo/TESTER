# inventory/management/commands/init_modules.py
from django.core.management.base import BaseCommand
from inventory.module_models import SystemModule


class Command(BaseCommand):
    help = 'Initialize system modules and their dependencies'

    def handle(self, *args, **kwargs):
        self.stdout.write('Initializing system modules...')
        
        # Create Client Marketplace module
        marketplace, created = SystemModule.objects.get_or_create(
            code='client_marketplace',
            defaults={
                'name': 'Client Marketplace',
                'description': 'E-commerce platform for clients to purchase products and services',
                'module_type': 'feature',
                'is_active': True,
                'icon_name': 'ShoppingCart',
                'color': 'bg-purple-500',
                'category': 'E-Commerce',
                'client_route': '/client/marketplace',
                'admin_route': '',
                'api_prefix': '/api/marketplace/',
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'✓ Created: {marketplace.name}'))
        else:
            self.stdout.write(f'  Already exists: {marketplace.name}')
        
        # Create Manage Departments module
        manage_departments, created = SystemModule.objects.get_or_create(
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
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'✓ Created: {manage_departments.name}'))
        else:
            self.stdout.write(f'  Already exists: {manage_departments.name}')

        self.stdout.write(self.style.SUCCESS('\n✓ Module initialization complete!'))
        self.stdout.write('\nModule Summary:')
        self.stdout.write(f'  - {marketplace.name}: {"Active" if marketplace.is_active else "Inactive"}')
        self.stdout.write(f'  - {manage_departments.name}: {"Active" if manage_departments.is_active else "Inactive"}')
