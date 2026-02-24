# inventory/serializers_modules.py
from rest_framework import serializers
from .module_models import SystemModule, ModuleDependency


class SystemModuleSerializer(serializers.ModelSerializer):
    """Serializer for SystemModule"""
    can_be_enabled = serializers.SerializerMethodField()
    dependencies = serializers.SerializerMethodField()
    dependent_modules = serializers.SerializerMethodField()
    
    class Meta:
        model = SystemModule
        fields = [
            'id', 'code', 'name', 'description', 'module_type',
            'is_active', 'icon_name', 'color', 'system_icon_url', 'system_icon_path','category',
            'client_route', 'admin_route', 'api_prefix',
            'can_be_enabled', 'dependencies', 'dependent_modules',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_can_be_enabled(self, obj):
        """Check if module can be enabled"""
        can_enable, reason = obj.can_be_enabled()
        return {
            'allowed': can_enable,
            'reason': reason
        }
    
    def get_dependencies(self, obj):
        """Get modules that this module depends on"""
        dependencies = ModuleDependency.objects.filter(dependent_module=obj)
        return [{
            'code': dep.required_module.code,
            'name': dep.required_module.name,
            'is_active': dep.required_module.is_active,
            'is_hard_dependency': dep.is_hard_dependency
        } for dep in dependencies]
    
    def get_dependent_modules(self, obj):
        """Get modules that depend on this module"""
        dependents = ModuleDependency.objects.filter(required_module=obj)
        return [{
            'code': dep.dependent_module.code,
            'name': dep.dependent_module.name,
            'is_active': dep.dependent_module.is_active,
            'is_hard_dependency': dep.is_hard_dependency
        } for dep in dependents]


class ModuleDependencySerializer(serializers.ModelSerializer):
    """Serializer for ModuleDependency"""
    dependent_module_name = serializers.CharField(source='dependent_module.name', read_only=True)
    required_module_name = serializers.CharField(source='required_module.name', read_only=True)
    
    class Meta:
        model = ModuleDependency
        fields = [
            'id', 'dependent_module', 'required_module',
            'dependent_module_name', 'required_module_name',
            'is_hard_dependency', 'created_at'
        ]
        read_only_fields = ['created_at']


class ModuleStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating module status"""
    is_active = serializers.BooleanField(required=True)
    
    def validate(self, data):
        module = self.context.get('module')
        
        # Check if module can be enabled
        if data['is_active'] and module:
            can_enable, reason = module.can_be_enabled()
            if not can_enable:
                raise serializers.ValidationError({
                    'is_active': reason
                })
        
        # Check if core module
        if module and module.module_type == 'core' and not data['is_active']:
            raise serializers.ValidationError({
                'is_active': 'Core modules cannot be disabled'
            })
        
        return data
