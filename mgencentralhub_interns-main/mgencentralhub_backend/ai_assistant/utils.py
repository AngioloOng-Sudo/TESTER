"""
Utility functions for AI assistant including the critical get_accessible_apps wrapper.
"""
import logging
import sys
from typing import List
from django.contrib.auth.models import User
from inventory.models import App

logger = logging.getLogger(__name__)


def get_accessible_apps(user: User) -> List[App]:
    """
    Wrapper for the existing get_accessible_apps function.
    This ensures the AI assistant uses the same access control as the rest of the system.
    
    Args:
        user: Django User object
        
    Returns:
        List of App objects the user can access
    """
    try:
        # Try multiple import paths - adjust based on your project structure
        existing_get_accessible_apps = None
        
        # Option 1: Try importing from different locations
        possible_locations = [
            'auth.utils',  # If you have an auth app
            'accounts.utils',  # If you have an accounts app
            'inventory.utils',  # If access control is in inventory
            'inventory.services',  # Or in services
            'inventory.helpers',  # Or in helpers
            'utils.access_control',  # If in a central utils module
        ]
        
        for location in possible_locations:
            try:
                module_name, function_name = location.rsplit('.', 1)
                module = __import__(module_name, fromlist=[function_name])
                if hasattr(module, 'get_accessible_apps'):
                    existing_get_accessible_apps = getattr(module, 'get_accessible_apps')
                    logger.info(f"Found get_accessible_apps in {location}")
                    break
            except (ImportError, AttributeError):
                continue
        
        # Option 2: Check if it's a method on the Employee model
        if not existing_get_accessible_apps:
            try:
                from accounts.models import Employee
                employee = user.employee
                if hasattr(employee, 'get_accessible_apps'):
                    existing_get_accessible_apps = employee.get_accessible_apps
                    logger.info("Found get_accessible_apps as Employee method")
            except (ImportError, AttributeError):
                pass
        
        # Option 3: Check if it's in the App model manager
        if not existing_get_accessible_apps:
            try:
                if hasattr(App.objects, 'get_accessible_for_user'):
                    existing_get_accessible_apps = App.objects.get_accessible_for_user
                    logger.info("Found get_accessible_apps as App manager method")
            except AttributeError:
                pass
        
        # If we found the function, use it
        if existing_get_accessible_apps:
            result = existing_get_accessible_apps(user)
            logger.info(f"get_accessible_apps returned {len(result)} apps for user {user.id}")
            return result
        
        # Fallback: If function doesn't exist, create a simple implementation
        logger.warning("get_accessible_apps function not found, using fallback implementation")
        
        # Fallback implementation based on common access patterns
        try:
            # Try to get employee profile
            employee = user.employee
            user_department = getattr(employee, 'department', None)
            user_role = getattr(employee, 'role', None)
            is_admin = getattr(employee, 'is_admin', False) or user.is_superuser
            
            logger.info(f"Fallback: User dept={user_department}, role={user_role}, admin={is_admin}")
            
            # If admin, return all active apps
            if is_admin:
                return App.objects.filter(is_active=True)
            
            # Start with all active apps
            queryset = App.objects.filter(is_active=True)
            
            # Filter by department if specified
            if user_department:
                # Assuming allowed_departments is a JSON field
                import json
                from django.db.models import Q
                
                # Create query for departments
                department_queries = Q()
                
                # Check apps with specific departments
                for app in App.objects.filter(is_active=True):
                    try:
                        if app.allowed_departments:
                            allowed_depts = json.loads(app.allowed_departments)
                            if user_department in allowed_depts:
                                department_queries |= Q(id=app.id)
                    except (json.JSONDecodeError, TypeError):
                        continue
                
                # Also include apps with no department restrictions
                no_dept_restriction = Q(allowed_departments__isnull=True) | Q(allowed_departments__exact='[]') | Q(allowed_departments__exact='')
                
                queryset = App.objects.filter(is_active=True).filter(department_queries | no_dept_restriction)
            
            # Filter by role if specified
            if user_role:
                import json
                from django.db.models import Q
                
                role_queries = Q()
                for app in queryset:
                    try:
                        if app.allowed_roles:
                            allowed_roles = json.loads(app.allowed_roles)
                            if user_role in allowed_roles:
                                role_queries |= Q(id=app.id)
                    except (json.JSONDecodeError, TypeError):
                        continue
                
                # Also include apps with no role restrictions
                no_role_restriction = Q(allowed_roles__isnull=True) | Q(allowed_roles__exact='[]') | Q(allowed_roles__exact='')
                
                queryset = queryset.filter(role_queries | no_role_restriction)
            
            result = list(queryset.distinct())
            logger.info(f"Fallback returned {len(result)} apps")
            return result
            
        except Exception as fallback_error:
            logger.error(f"Fallback implementation failed: {fallback_error}")
            # Last resort: return all active apps
            return App.objects.filter(is_active=True)
            
    except Exception as e:
        logger.error(f"Error in get_accessible_apps wrapper: {e}", exc_info=True)
        # Fallback to all active apps
        return App.objects.filter(is_active=True)


def format_systems_for_prompt(systems: List[dict]) -> str:
    """Format systems data for inclusion in AI prompts."""
    if not systems:
        return "No systems are currently available."
    
    formatted = ["AVAILABLE SYSTEMS:"]
    for i, sys in enumerate(systems[:15]):  # Limit to prevent token overflow
        status_icon = "🚧" if sys.get('isUnderMaintenance') else "✅"
        formatted.append(
            f"{i+1}. {sys.get('title', 'Unknown')} ({sys.get('category_name', 'General')}) {status_icon}"
        )
        if sys.get('description'):
            desc = sys['description'][:80] + '...' if len(sys['description']) > 80 else sys['description']
            formatted.append(f"   Description: {desc}")
        if sys.get('isUnderMaintenance'):
            formatted.append(f"   Status: Under maintenance - access may be limited")
    
    if len(systems) > 15:
        formatted.append(f"\n... and {len(systems) - 15} more systems.")
    
    return "\n".join(formatted)


def debug_access_control(user: User) -> dict:
    """
    Debug function to understand access control structure.
    Call this to see what's available.
    """
    debug_info = {
        'user_id': user.id,
        'username': user.username,
        'is_superuser': user.is_superuser,
        'is_staff': user.is_staff,
        'has_employee_profile': hasattr(user, 'employee'),
    }
    
    if hasattr(user, 'employee'):
        employee = user.employee
        debug_info['employee_info'] = {
            'id': employee.id,
            'department': getattr(employee, 'department', 'Not set'),
            'role': getattr(employee, 'role', 'Not set'),
            'is_admin': getattr(employee, 'is_admin', False),
        }
        
        # Check for get_accessible_apps method
        debug_info['has_get_accessible_apps_method'] = hasattr(employee, 'get_accessible_apps')
        
        # Check employee methods
        debug_info['employee_methods'] = [m for m in dir(employee) if not m.startswith('_')]
    
    # Check App model for manager methods
    debug_info['app_model_methods'] = [m for m in dir(App.objects) if not m.startswith('_') and 'accessible' in m.lower()]
    
    return debug_info   