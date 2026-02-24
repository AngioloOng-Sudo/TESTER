from django.contrib import admin
from .models import AppCategory, App, AppAccessPolicy, AppDirectAccess, ExternalAppCredentials, FavoriteApp
from .module_models import SystemModule, ModuleDependency

class AppAdmin(admin.ModelAdmin):
    # Added status_custom_label to display for transparency
    list_display = ('app_name', 'category', 'status_display', 'status_custom_label', 'is_active', 'scheduled_at')
    list_filter = ('category', 'status', 'is_active')
    search_fields = ('app_name', 'description')
    readonly_fields = ('created_at', 'updated_at')
    
    # Added fieldsets to make editing the status easier
    fieldsets = (
        ('Core Info', {'fields': ('app_name', 'app_url', 'category', 'description', 'system_logo')}),
        ('Status & Scheduling', {'fields': ('status', 'status_custom_label', 'scheduled_at', 'is_active')}),
        ('Access Control', {'fields': ('owner_employee', 'is_personal', 'allowed_roles', 'allowed_departments')}),
        ('UI Presentation', {'fields': ('icon_name', 'color', 'system_icon_url', 'system_icon_path')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )

class CredentialAdmin(admin.ModelAdmin):
    list_display = ('user', 'app', 'external_app_username')
    search_fields = ('user__email', 'app__app_name', 'external_app_username')

admin.site.register(AppCategory)
admin.site.register(App, AppAdmin)
admin.site.register(AppAccessPolicy)
admin.site.register(AppDirectAccess)
admin.site.register(ExternalAppCredentials, CredentialAdmin)

@admin.register(FavoriteApp)
class FavoriteAppAdmin(admin.ModelAdmin):
    list_display = ('user', 'app', 'module') # Added module to display
    list_filter = ('app', 'module') 
    search_fields = ('user__email', 'app__app_name', 'module__name')
    autocomplete_fields = ['user', 'app', 'module'] 

@admin.register(SystemModule)
class SystemModuleAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'module_type', 'is_active', 'category', 'created_at')
    list_filter = ('module_type', 'is_active', 'category')
    search_fields = ('name', 'code', 'description')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('code', 'name', 'description', 'module_type', 'is_active')
        }),
        ('Display Settings', {
            'fields': ('icon_name', 'color', 'category')
        }),
        ('Routes & API', {
            'fields': ('client_route', 'admin_route', 'api_prefix')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

@admin.register(ModuleDependency)
class ModuleDependencyAdmin(admin.ModelAdmin):
    list_display = ('dependent_module', 'required_module', 'is_hard_dependency', 'created_at')
    list_filter = ('is_hard_dependency',)
    search_fields = ('dependent_module__name', 'required_module__name')
    readonly_fields = ('created_at',)