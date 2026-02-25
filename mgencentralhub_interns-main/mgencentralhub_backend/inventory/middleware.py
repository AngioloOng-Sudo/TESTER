# inventory/middleware.py
"""
Module Control Middleware - Enforces module activation status at API level.
Blocks access to disabled modules' API endpoints.
"""
from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from .module_models import SystemModule


class ModuleAccessControlMiddleware(MiddlewareMixin):
    """
    Middleware to enforce module activation status.
    Blocks API requests to inactive modules.
    """
    
    def __init__(self, get_response):
        super().__init__(get_response)
        self.get_response = get_response
        self._module_cache = {}
        self._cache_timestamp = None
    
    def _get_module_status(self, code):
        """Get module status with simple caching"""
        import time
        current_time = time.time()
        
        # Refresh cache every 60 seconds
        if self._cache_timestamp is None or (current_time - self._cache_timestamp) > 60:
            self._module_cache = {}
            self._cache_timestamp = current_time
        
        if code not in self._module_cache:
            try:
                module = SystemModule.objects.get(code=code)
                self._module_cache[code] = module.is_active
            except SystemModule.DoesNotExist:
                # Module not found = allow access (default behavior)
                self._module_cache[code] = True
        
        return self._module_cache[code]
    
    def process_request(self, request):
        """Check if the requested endpoint belongs to an inactive module"""
        path = request.path.lower()
        
        # Skip middleware for:
        # 1. Django admin
        # 2. Static/media files
        # 3. Module management endpoints (so admins can toggle modules)
        # 4. Auth endpoints
        if any([
            path.startswith('/admin/'),
            path.startswith('/static/'),
            path.startswith('/media/'),
            path.startswith('/api/inventory/modules'),
            path.startswith('/api/auth/login'),
            path.startswith('/api/auth/token'),
            path == '/api/auth/me/',
        ]):
            return None
        
        # Check marketplace module
        if path.startswith('/api/marketplace/'):
            if not self._get_module_status('client_marketplace'):
                return JsonResponse({
                    'error': 'Module Disabled',
                    'message': 'The Client Marketplace module is currently inactive.',
                    'module': 'client_marketplace'
                }, status=403)
        
        # Check manage clients module (admin endpoints)
        if path.startswith('/api/auth/clients/') and request.method != 'GET':
            # Allow GET for profile viewing, but block modifications
            if not self._get_module_status('manage_clients'):
                return JsonResponse({
                    'error': 'Module Disabled',
                    'message': 'The Manage Clients module is currently inactive.',
                    'module': 'manage_clients'
                }, status=403)
        
        # Check manage departments module
        if path.startswith('/api/auth/departments/') and request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
            if not self._get_module_status('manage_departments'):
                return JsonResponse({
                    'error': 'Module Disabled',
                    'message': 'The Manage Departments module is currently inactive.',
                    'module': 'manage_departments'
                }, status=403)

        # Check manage products module
        if '/products/' in path and any([
            path.startswith('/api/marketplace/products/'),
            path.startswith('/api/admin/products/')
        ]):
            # Allow GET (viewing) but block POST/PUT/DELETE (management)
            if request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
                if not self._get_module_status('manage_products'):
                    return JsonResponse({
                        'error': 'Module Disabled',
                        'message': 'The Manage Products module is currently inactive.',
                        'module': 'manage_products'
                    }, status=403)
        
        return None
    
    def process_view(self, request, view_func, view_args, view_kwargs):
        """Additional view-level checking if needed"""
        return None
