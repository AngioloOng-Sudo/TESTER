# inventory/module_models.py
"""
Module Control System - Allows enabling/disabling entire system modules
and managing dependencies between modules.
"""
from django.db import models
from django.core.exceptions import ValidationError


class SystemModule(models.Model):
    """
    Represents a controllable system module (e.g., Client Marketplace, Employee Management).
    """
    MODULE_TYPES = (
        ('core', 'Core Module'),           # Cannot be disabled
        ('feature', 'Feature Module'),     # Can be disabled
        ('admin', 'Admin Support Module'), # Supporting modules for other features
    )
    
    code = models.CharField(
        max_length=100, 
        unique=True,
        help_text="Unique identifier for the module (e.g., 'client_marketplace', 'manage_clients')"
    )
    name = models.CharField(max_length=200, help_text="Display name for the module")
    description = models.TextField(blank=True, help_text="Description of what this module does")
    module_type = models.CharField(max_length=20, choices=MODULE_TYPES, default='feature')
    
    is_active = models.BooleanField(default=True, help_text="Whether this module is currently enabled")

    system_icon_url = models.URLField(
        blank=True,
        null=True,
        help_text="Supabase or external URL for system icon"
    )

    system_icon_path = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        help_text="Supabase object path (for deletion/replacement)"
    )
    
    # System configuration
    icon_name = models.CharField(max_length=50, default='Package', help_text="Lucide icon name")
    color = models.CharField(max_length=50, default='bg-blue-500', help_text="Tailwind color class")
    category = models.CharField(max_length=100, default='General', help_text="Module category")
    
    # Module URLs and routes
    client_route = models.CharField(max_length=200, blank=True, help_text="Client-side route path")
    admin_route = models.CharField(max_length=200, blank=True, help_text="Admin-side route path")
    api_prefix = models.CharField(max_length=100, blank=True, help_text="API URL prefix (e.g., '/api/marketplace/')")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
        verbose_name = "System Module"
        verbose_name_plural = "System Modules"
    
    def __str__(self):
        status = "✓" if self.is_active else "✗"
        return f"{status} {self.name}"
    
    def save(self, *args, **kwargs):
        # Core modules cannot be disabled
        if self.module_type == 'core' and not self.is_active:
            raise ValidationError("Core modules cannot be disabled")
        
        # When disabling a module, disable all dependent modules
        if not self.is_active and self.pk:
            old_instance = SystemModule.objects.get(pk=self.pk)
            if old_instance.is_active:  # Status changed from active to inactive
                self._disable_dependents()
        
        super().save(*args, **kwargs)
    
    def _disable_dependents(self):
        """Disable all modules that depend on this one"""
        dependents = ModuleDependency.objects.filter(required_module=self)
        for dependency in dependents:
            if dependency.dependent_module.is_active:
                dependency.dependent_module.is_active = False
                dependency.dependent_module.save()
    
    def can_be_enabled(self):
        """Check if this module can be enabled (all dependencies are met)"""
        dependencies = ModuleDependency.objects.filter(dependent_module=self)
        for dependency in dependencies:
            if not dependency.required_module.is_active:
                return False, f"Required module '{dependency.required_module.name}' is not active"
        return True, None


class ModuleDependency(models.Model):
    """
    Defines dependencies between modules.
    If module A depends on module B, then B must be active for A to work.
    """
    dependent_module = models.ForeignKey(
        SystemModule,
        on_delete=models.CASCADE,
        related_name='dependencies',
        help_text="The module that requires another module"
    )
    required_module = models.ForeignKey(
        SystemModule,
        on_delete=models.CASCADE,
        related_name='required_by',
        help_text="The module that is required"
    )
    
    is_hard_dependency = models.BooleanField(
        default=True,
        help_text="If True, dependent module cannot function without required module. "
                  "If False, it's a soft dependency (optional feature)."
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('dependent_module', 'required_module')
        verbose_name = "Module Dependency"
        verbose_name_plural = "Module Dependencies"
    
    def __str__(self):
        dependency_type = "requires" if self.is_hard_dependency else "optionally uses"
        return f"{self.dependent_module.name} {dependency_type} {self.required_module.name}"
    
    def clean(self):
        # Prevent circular dependencies
        if self.dependent_module == self.required_module:
            raise ValidationError("A module cannot depend on itself")
        
        # Check for circular dependencies
        if self._would_create_circular_dependency():
            raise ValidationError("This dependency would create a circular dependency chain")
    
    def _would_create_circular_dependency(self):
        """Check if adding this dependency would create a circular reference"""
        visited = set()
        
        def has_path(from_module, to_module):
            if from_module == to_module:
                return True
            if from_module in visited:
                return False
            visited.add(from_module)
            
            dependencies = ModuleDependency.objects.filter(dependent_module=from_module)
            for dep in dependencies:
                if has_path(dep.required_module, to_module):
                    return True
            return False
        
        return has_path(self.required_module, self.dependent_module)
