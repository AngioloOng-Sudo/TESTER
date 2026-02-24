from rest_framework.permissions import BasePermission
from accounts.models import Client

class IsClient(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and isinstance(request.user, Client))
