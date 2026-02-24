from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Employee, Client, Department, JobTitle, Role
from .forms import EmployeeCreationForm, EmployeeChangeForm


# =====================================================
# EMPLOYEE ADMIN
# =====================================================

class EmployeeAdmin(UserAdmin):
    add_form = EmployeeCreationForm
    form = EmployeeChangeForm
    model = Employee

    list_display = (
        'employee_id',
        'email',
        'first_name',
        'last_name',
        'middle_name',
        'extension',
        'department',
        'birth_date',
        'system_role',
        'status',
        'profile_picture'
    )

    list_filter = ('department', 'system_role', 'status', 'is_active')

    fieldsets = (
        (None, {'fields': ('email', 'password')}),

        ('Personal Info', {
            'fields': (
                'first_name',
                'last_name',
                'middle_name',
                'extension',
                'contact',
                'birth_date',
                'profile_picture'
            )
        }),

        ('Organization', {
            'fields': (
                'employee_id',
                'department',
                'job_title',
                'roles',
                'system_role',
                'status'
            )
        }),

        ('Permissions', {
            'fields': (
                'is_active',
                'is_staff',
                'is_superuser',
                'groups',
                'user_permissions'
            )
        }),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email',
                'employee_id',
                'first_name',
                'last_name',
                'middle_name',
                'extension',
                'birth_date',
                'department',
                'job_title',
                'roles',
                'system_role',
                'password_1',
                'password_2'
            ),
        }),
    )

    search_fields = ('email', 'first_name', 'last_name', 'employee_id')
    ordering = ('email',)


# =====================================================
# CLIENT ADMIN
# =====================================================

@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    model = Client

    list_display = (
        'client_id',
        'email',
        'first_name',
        'last_name',
        'status',
        'is_active',
        'date_joined'
    )

    list_filter = ('status', 'is_active', 'date_joined')

    search_fields = (
        'client_id',
        'email',
        'first_name',
        'last_name'
    )

    ordering = ('-date_joined',)

    fieldsets = (
        (None, {'fields': ('email', 'password')}),

        ('Client Info', {
            'fields': (
                'client_id',
                'first_name',
                'last_name',
                'status'
            )
        }),

        ('System', {
            'fields': (
                'is_active',
            )
        }),
    )

    readonly_fields = (
        'client_id',
        'date_joined',
        'last_login'
    )


# =====================================================
# REGISTER OTHERS
# =====================================================

admin.site.register(Employee, EmployeeAdmin)
admin.site.register(Department)
admin.site.register(JobTitle)
# jerwin code: Role admin for RBAC management
@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'assigned_employees')
    search_fields = ('name', 'slug')

    def assigned_employees(self, obj):
        employees = obj.employees.all()
        if not employees:
            return "None"
        return ", ".join([e.get_full_name() or e.email for e in employees])
    assigned_employees.short_description = 'Assigned Employees'
# jerwin code end



