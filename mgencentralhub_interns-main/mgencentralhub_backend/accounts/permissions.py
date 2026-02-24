# accounts/permissions.py

from rest_framework import permissions
from accounts.models import Employee, Client


class IsAdminUser(permissions.BasePermission):
    """
    Employee admin only:
    - Django superuser OR
    - Employee with system_role = 'admin'
    """

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        # Django superuser always allowed
        if getattr(user, "is_superuser", False):
            return True

        # Employee admin
        return isinstance(user, Employee) and getattr(user, "system_role", None) == "admin"


class IsEmployee(permissions.BasePermission):
    """Any authenticated Employee"""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and isinstance(user, Employee))


class IsClient(permissions.BasePermission):
    """Any authenticated Client"""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and isinstance(user, Client))


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Object-level:
    - Owner of object OR
    - Superuser OR
    - Admin employee
    """

    def has_object_permission(self, request, view, obj):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        # Superuser
        if getattr(user, "is_superuser", False):
            return True

        # Admin employee
        if isinstance(user, Employee) and getattr(user, "system_role", None) == "admin":
            return True

        # Owner
        return getattr(obj, "id", None) == getattr(user, "id", None)