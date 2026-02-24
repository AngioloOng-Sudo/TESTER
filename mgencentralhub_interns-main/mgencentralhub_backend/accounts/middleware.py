from django.http import HttpResponseForbidden
from accounts.models import Client, Employee


class RoleBasedAccessMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_view(self, request, view_func, view_args, view_kwargs):
        path = request.path.lower()

        # ==============================
        # 1. ALWAYS ALLOW AUTH ROUTESs
        # ==============================
        if path.startswith("/api/auth/"):
            return None

        # ==============================
        # 2. ALWAYS ALLOW SUPERUSERS
        # ==============================
        if request.user.is_authenticated and getattr(request.user, "is_superuser", False):
            return None

        # ==============================
        # 3. REQUIRE AUTH BEYOND THIS
        # ==============================
        if not request.user or not request.user.is_authenticated:
            return HttpResponseForbidden("Authentication required")

        # ==============================
        # 4. ROLE-BASED ROUTE GUARDS
        # ==============================

        # ---- ADMIN ONLY ----
        if path.startswith("/api/admin/"):
            if not isinstance(request.user, Employee) or request.user.system_role != "admin":
                return HttpResponseForbidden("Admin access required")

        # ---- EMPLOYEE (+ ADMIN) ----
        elif path.startswith("/api/employee/"):
            if not isinstance(request.user, Employee):
                return HttpResponseForbidden("Employee access required")

        # ---- CLIENT ONLY ----
        elif (
            path.startswith("/api/client/")
            or path.startswith("/api/notifications/client/")
            or path.startswith("/api/marketplace/")
        ):
            if not isinstance(request.user, Client):
                return HttpResponseForbidden("Client access required")

        # ==============================
        # 5. DEFAULT → ALLOW
        # ==============================
        return None