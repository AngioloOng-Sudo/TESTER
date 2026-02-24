# inventory/views_modules.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django_filters.rest_framework import DjangoFilterBackend

from accounts.permissions import IsAdminUser
from .module_models import SystemModule, ModuleDependency
from .serializers_modules import (
    SystemModuleSerializer,
    ModuleDependencySerializer,
    ModuleStatusUpdateSerializer
)


class SystemModuleViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing system modules.
    Admin-only access for full CRUD operations.
    Authenticated users can view active modules.
    """
    queryset = SystemModule.objects.all()
    serializer_class = SystemModuleSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['code', 'is_active', 'module_type']
    
    def get_permissions(self):
        # Only admins can create, update, delete
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'toggle_status', 'toggle_by_code']:
            return [IsAdminUser()]
        # All authenticated users can view
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """Filter modules based on user permissions"""
        user = self.request.user
        
        # Admins see all modules
        if hasattr(user, 'system_role') and user.system_role == 'admin':
            return SystemModule.objects.all()
        
        # Regular users only see active modules
        return SystemModule.objects.filter(is_active=True)
    
    @action(detail=True, methods=['post'], url_path='toggle-status')
    def toggle_status(self, request, pk=None):
        """
        Toggle module active status.
        Validates dependencies and automatically disables dependent modules.
        """
        module = self.get_object()
        serializer = ModuleStatusUpdateSerializer(
            data=request.data,
            context={'module': module}
        )
        
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        new_status = serializer.validated_data['is_active']
        old_status = module.is_active
        
        module.is_active = new_status
        
        try:
            module.save()
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get affected modules
        affected_modules = []
        if old_status and not new_status:  # Disabling
            # Get all dependent modules that were disabled
            dependents = ModuleDependency.objects.filter(
                required_module=module
            ).select_related('dependent_module')
            affected_modules = [
                {
                    'code': dep.dependent_module.code,
                    'name': dep.dependent_module.name,
                    'is_active': dep.dependent_module.is_active
                }
                for dep in dependents
            ]
        
        return Response({
            'message': f"Module '{module.name}' {'activated' if new_status else 'deactivated'} successfully",
            'module': SystemModuleSerializer(module).data,
            'affected_modules': affected_modules
        })
    
    @action(detail=False, methods=['get'], url_path='active')
    def active_modules(self, request):
        """Get all active modules"""
        active = SystemModule.objects.filter(is_active=True)
        serializer = self.get_serializer(active, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'], url_path='toggle-by-code')
    def toggle_by_code(self, request):
        """
        Toggle module status by code.
        Body: { "code": "client_marketplace", "is_active": true }
        """
        code = request.data.get('code')
        if not code:
            return Response(
                {'error': 'Module code is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            module = SystemModule.objects.get(code=code)
        except SystemModule.DoesNotExist:
            return Response(
                {'error': f"Module '{code}' not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = ModuleStatusUpdateSerializer(
            data=request.data,
            context={'module': module}
        )
        
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        new_status = serializer.validated_data['is_active']
        old_status = module.is_active
        
        module.is_active = new_status
        
        try:
            module.save()
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get affected modules
        affected_modules = []
        if old_status and not new_status:  # Disabling
            # Get all dependent modules that were disabled
            dependents = ModuleDependency.objects.filter(
                required_module=module
            ).select_related('dependent_module')
            affected_modules = [
                {
                    'code': dep.dependent_module.code,
                    'name': dep.dependent_module.name,
                    'is_active': dep.dependent_module.is_active
                }
                for dep in dependents
            ]
        
        return Response({
            'message': f"Module '{module.name}' {'activated' if new_status else 'deactivated'} successfully",
            'module': SystemModuleSerializer(module).data,
            'affected_modules': affected_modules
        })
    
    @action(detail=False, methods=['get'], url_path='check')
    def check_module(self, request):
        """
        Check if a specific module is active by code.
        Query param: code=client_marketplace
        """
        code = request.query_params.get('code')
        if not code:
            return Response(
                {'error': 'Module code is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            module = SystemModule.objects.get(code=code)
            return Response({
                'code': module.code,
                'name': module.name,
                'is_active': module.is_active,
                'module_type': module.module_type
            })
        except SystemModule.DoesNotExist:
            return Response(
                {'error': f"Module '{code}' not found"},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['post'], url_path='check-multiple')
    def check_multiple(self, request):
        """
        Check status of multiple modules at once.
        Body: { "codes": ["client_marketplace", "manage_clients"] }
        """
        codes = request.data.get('codes', [])
        if not codes:
            return Response(
                {'error': 'Module codes are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        modules = SystemModule.objects.filter(code__in=codes)
        result = {
            module.code: {
                'name': module.name,
                'is_active': module.is_active,
                'module_type': module.module_type
            }
            for module in modules
        }
        
        return Response(result)


class ModuleDependencyViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing module dependencies.
    Admin-only access.
    """
    queryset = ModuleDependency.objects.all()
    serializer_class = ModuleDependencySerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        """Optionally filter by module"""
        queryset = super().get_queryset()
        
        module_code = self.request.query_params.get('module')
        if module_code:
            queryset = queryset.filter(
                Q(dependent_module__code=module_code) |
                Q(required_module__code=module_code)
            )
        
        return queryset
