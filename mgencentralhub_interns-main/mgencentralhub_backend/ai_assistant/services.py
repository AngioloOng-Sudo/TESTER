# ai_assistant/services.py
"""
Service layer for AI assistant operations.
Handles system data processing, filtering, and business logic.
"""
import logging
from typing import List, Dict, Optional
from django.contrib.auth.models import User
from django.conf import settings

logger = logging.getLogger(__name__)


class AISystemService:
    """
    Service for handling AI assistant system-related operations.
    """
        
    @staticmethod
    def get_accessible_systems_for_user(user: User) -> List[Dict]:
        try:
            from inventory.views import get_accessible_apps

            accessible_apps = get_accessible_apps(user)
            logger.info(f"Found {len(accessible_apps)} accessible apps for user {user.id}")

            systems = []

            for app in accessible_apps:
                allowed_roles = app.allowed_roles or []
                allowed_departments = app.allowed_departments or []

                # Resolve department names
                department_names = []

                if allowed_departments:
                    try:
                        from accounts.models import Department

                        departments = Department.objects.filter(
                            slug__in=allowed_departments
                        )
                        department_names = [dept.name for dept in departments]

                    except Exception as e:
                        logger.warning(f"Could not resolve department names: {e}")
                        department_names = allowed_departments

                # Resolve category
                category_name = "General"
                if app.category:
                    category_name = app.category.name

                system_data = {
                    "id": str(app.id),
                    "title": app.app_name or "Unnamed System",
                    "description": app.description or "",
                    "department_names": department_names,
                    "departments": allowed_departments,
                    "category_name": category_name,
                    "icon_name": app.icon_name or "default-system",
                    "color": app.color or "#3B82F6",
                    "url": app.app_url or "#",
                    "isActive": app.is_active,
                    "isUnderMaintenance": app.status == "maintenance",
                    "availability": app.status or "active",
                    "accessRoles": allowed_roles,
                    "accessDepartments": allowed_departments,
                    "is_favorite": False,
                    "is_personal": getattr(app, "is_personal", False),
                    "owner_id": getattr(app, "owner_employee_id", None),
                }

                systems.append(system_data)

            logger.debug(f"Processed {len(systems)} systems for user {user.id}")
            return systems

        except ImportError as e:
            logger.error(f"Cannot import get_accessible_apps: {e}")
            return []

        except Exception as e:
            logger.error(f"Error getting systems: {e}", exc_info=True)
            return []


    @staticmethod
    def build_maintenance_context(systems: List[Dict]) -> Dict:
        """
        Build context about systems under maintenance.
        """
        maintenance_systems = [
            sys for sys in systems 
            if sys.get('isUnderMaintenance') or sys.get('availability') == 'maintenance'
        ]
        
        return {
            'has_maintenance': len(maintenance_systems) > 0,
            'maintenance_count': len(maintenance_systems),
            'maintenance_systems': [
                {
                    'title': sys.get('title'),
                    'description': sys.get('description', ''),
                    'availability': sys.get('availability', 'active')
                }
                for sys in maintenance_systems[:5]  # Limit to 5 for context
            ]
        }

    @staticmethod
    def get_systems_by_department(systems: List[Dict], department_query: str) -> List[Dict]:
        """
        Filter systems by department name or ID.
        """
        if not department_query:
            return systems
            
        department_lower = department_query.lower()
        filtered = []
        
        for system in systems:
            # Check department names
            dept_names = system.get('department_names', [])
            if any(department_lower in dept_name.lower() for dept_name in dept_names):
                filtered.append(system)
                continue
                
            # Check department IDs (as strings)
            dept_ids = system.get('departments', [])
            if any(department_lower == str(dept_id).lower() for dept_id in dept_ids):
                filtered.append(system)
                continue
                
            # Check category name (for backward compatibility)
            category = system.get('category_name', '').lower()
            if department_lower in category:
                filtered.append(system)
        
        return filtered

    @staticmethod
    def get_systems_by_category(systems: List[Dict], category_query: str) -> List[Dict]:
        """
        Filter systems by category.
        """
        if not category_query:
            return systems
            
        category_lower = category_query.lower()
        return [
            system for system in systems
            if category_lower in system.get('category_name', '').lower()
        ]

    @staticmethod
    def find_system_by_name(systems: List[Dict], system_name: str) -> Optional[Dict]:
        """
        Find a specific system by name (fuzzy matching).
        """
        if not system_name:
            return None
            
        name_lower = system_name.lower()
        
        # First: Exact match (case-insensitive)
        for system in systems:
            if system.get('title', '').lower() == name_lower:
                return system
        
        # Second: Contains match
        for system in systems:
            if name_lower in system.get('title', '').lower():
                return system
        
        # Third: Partial match on words
        for system in systems:
            system_title = system.get('title', '').lower()
            system_words = system_title.split()
            query_words = name_lower.split()
            
            if any(query_word in system_title for query_word in query_words):
                return system
        
        return None

    @staticmethod
    def get_onboarding_recommendations(user: User, systems: List[Dict]) -> List[Dict]:
        """
        Get recommended systems for user onboarding.
        Based on user's roles, departments, and system popularity.
        """
        if not systems:
            return []
        
        # Get user's role from profile (assuming it exists)
        user_role = None
        if hasattr(user, 'profile') and user.profile:
            user_role = getattr(user.profile, 'role', None)
        
        # Get user's department from profile
        user_department = None
        if hasattr(user, 'profile') and user.profile:
            user_department = getattr(user.profile, 'department_id', None)
        
        scored_systems = []
        
        for system in systems:
            score = 0
            
            # Boost score if user's role has access
            user_roles = [user_role] if user_role else []
            system_roles = system.get('accessRoles', [])
            
            if any(role in system_roles for role in user_roles):
                score += 3
            
            # Boost score if user's department has access
            if user_department and user_department in system.get('accessDepartments', []):
                score += 2
            
            # Boost active systems
            if system.get('isActive'):
                score += 1
            
            # Penalize systems under maintenance
            if system.get('isUnderMaintenance'):
                score -= 2
            
            # Common essential systems (you can customize this list)
            essential_keywords = ['hr', 'payroll', 'email', 'calendar', 'messaging', 'directory']
            system_title = system.get('title', '').lower()
            if any(keyword in system_title for keyword in essential_keywords):
                score += 1
            
            if score > 0:
                scored_systems.append((score, system))
        
        # Sort by score (highest first)
        scored_systems.sort(key=lambda x: x[0], reverse=True)
        
        # Return top recommendations
        max_recommendations = settings.AI_ASSISTANT_CONFIG.get('MAX_ONBOARDING_RECOMMENDATIONS', 5)
        return [system for _, system in scored_systems[:max_recommendations]]