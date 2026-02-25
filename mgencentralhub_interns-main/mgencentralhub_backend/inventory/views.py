from urllib import request
from rest_framework import viewsets, permissions, status
import re
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from django.db import transaction
from django.http import JsonResponse
# Removed AppAccessPolicy, AppDirectAccess imports
from .models import FavoriteApp, App, AppCategory, ExternalAppCredentials
from .serializers import AppSerializer, ExternalAppCredentialsSerializer, DecryptedCredentialSerializer, FavoriteAppSerializer, PersonalAppSerializer
from django.db import IntegrityError
from .module_models import SystemModule
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from types import SimpleNamespace

from inventory.services.system_icons import upload_system_icon, delete_system_icon

# Helper function to check if user is admin


def is_user_admin(user):
    return getattr(user, 'system_role', '') == 'admin' or getattr(user, 'is_superuser', False)

# --- Simplified Core Access Logic ---


def get_accessible_apps(user):
    if not user.is_authenticated:
        return App.objects.none()

    # Option 1: Admin sees all global apps only (current behavior)
    if is_user_admin(user):
        return App.objects.filter(is_personal=False).order_by("app_name")

    # Option 2: If admins should also see their personal apps, use this instead:
    # if is_user_admin(user):
    #     return App.objects.filter(
    #         Q(is_personal=False) |
    #         Q(is_personal=True, owner_employee=user)
    #     ).order_by("app_name")

    # Employees: All global apps + their own personal apps
    global_apps = App.objects.filter(
        is_personal=False,
        status__in=['active', 'maintenance', 'coming_soon', 'others']
    )

    personal_apps = App.objects.filter(
        is_personal=True,
        owner_employee=user
    )

    return (global_apps | personal_apps).distinct().order_by("app_name")


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def upload_system_icon_view(request):
    file = request.FILES.get("icon")

    if not file:
        return Response(
            {"error": "No icon file provided"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Use a temporary object; real system ID will be used on save
    temp_system = SimpleNamespace(id="temp")

    try:
        icon_url, icon_path = upload_system_icon(file, temp_system)
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return Response(
        {
            "iconUrl": icon_url,
            "iconPath": icon_path,
        },
        status=status.HTTP_201_CREATED
    )


# --- ViewSets ---

class AppViewSet(viewsets.ModelViewSet):
    serializer_class = AppSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return get_accessible_apps(self.request.user)

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context.update({'request': self.request})
        return context

    def get_serializer_class(self):
        user = self.request.user

        # Personal app editing
        if self.action in ["update", "partial_update", "retrieve"]:
            try:
                obj = self.get_object()
                if obj.is_personal:
                    return PersonalAppSerializer
            except:
                # If object not accessible, fall back to default
                pass

        return AppSerializer

    def perform_create(self, serializer):
        user = self.request.user
        is_admin = is_user_admin(user)

        if is_admin:
            system_category, _ = AppCategory.objects.get_or_create(
                name="System"
            )

            serializer.save(
                is_personal=False,
                owner_employee=None,
                category=system_category
            )
        else:
            personal_category, _ = AppCategory.objects.get_or_create(
                name="Personal"
            )

            serializer.save(
                is_personal=True,
                owner_employee=user,
                category=personal_category,
                allowed_roles=[],
                allowed_departments=[]
            )

    def perform_update(self, serializer):
        app = self.get_object()
        user = self.request.user
        is_admin = is_user_admin(user)

        # Personal app ownership check - NO ADMIN OVERRIDE
        if app.is_personal and app.owner_employee != user:
            raise permissions.PermissionDenied(
                "You can only edit your own personal systems")

        # Global apps: admin-only
        if not app.is_personal and not is_admin:
            raise permissions.PermissionDenied(
                "Only admins can edit global apps")

        new_status = serializer.validated_data.get('status')
        custom_label = serializer.validated_data.get('status_custom_label')
        if new_status == 'others':
            print(f" Updating App {app.id} to Custom Status: {custom_label}")

        new_status = serializer.validated_data.get('status_description')

        # Handle icon replacement - delete old file if replaced
        old_path = app.system_icon_path
        new_path = serializer.validated_data.get(
            "system_icon_path",
            app.system_icon_path
        )

        # Icon replaced → delete old file from Supabase
        if old_path and new_path and old_path != new_path:
            delete_system_icon(old_path)

        serializer.save()

    def destroy(self, request, *args, **kwargs):
        app_id = kwargs.get("pk")
        user = request.user
        is_admin = is_user_admin(user)

        try:
            if is_admin:
                # Admins can only delete global apps
                app = get_object_or_404(
                    App.objects.filter(is_personal=False),
                    pk=app_id
                )
            else:
                # Employees can only delete their own personal apps
                app = get_object_or_404(
                    App.objects.filter(is_personal=True, owner_employee=user),
                    pk=app_id
                )
        except Exception:
            raise permissions.PermissionDenied(
                "App not found or you don't have permission to delete it")

        # Delete Supabase icon if exists
        if app.system_icon_path:
            delete_system_icon(app.system_icon_path)

        # Explicit deletes first - keeping only models that still exist
        ExternalAppCredentials.objects.filter(app=app).delete()
        FavoriteApp.objects.filter(app=app).delete()

        # These can be removed if models are deleted
        # AppAccessPolicy.objects.filter(app=app).delete()
        # AppDirectAccess.objects.filter(app=app).delete()

        # Delete app
        app.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["delete"], url_path="force-delete")
    def force_delete(self, request, pk=None):
        user = request.user
        is_admin = is_user_admin(user)

        if not is_admin:
            raise permissions.PermissionDenied(
                "Only admins can force-delete apps")

        app = App.objects.filter(pk=pk, is_personal=False).first()

        # If app does not exist or is personal, treat as already deleted
        if not app:
            return Response(status=status.HTTP_204_NO_CONTENT)

        # Block force-delete on personal apps (even for admins)
        if app.is_personal:
            raise permissions.PermissionDenied(
                "Personal systems cannot be force-deleted by admins"
            )

        # Delete Supabase icon if exists
        if app.system_icon_path:
            delete_system_icon(app.system_icon_path)

        # Explicit cleanup
        ExternalAppCredentials.objects.filter(app=app).delete()
        FavoriteApp.objects.filter(app=app).delete()

        # These can be removed if models are deleted
        # AppAccessPolicy.objects.filter(app=app).delete()
        # AppDirectAccess.objects.filter(app=app).delete()

        app.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'])
    def search(self, request):
        query = (request.GET.get("q") or "").strip()
        if not query:
            return Response({"results": []})

        q_norm = re.sub(r"\s+", " ", query).strip()
        q_low = q_norm.lower()

        qs = self.get_queryset()

        if " " in q_norm:
            # Every word must appear somewhere in the name/description
            words = q_norm.split()
            for word in words:
                qs = qs.filter(
                    Q(app_name__icontains=word) |
                    Q(description__icontains=word)
                )
        else:
            qs = qs.filter(
                Q(app_name__icontains=q_norm) |
                Q(description__icontains=q_norm)
            )

        serializer = self.get_serializer(
            qs, many=True, context={"request": request})
        results = serializer.data

        def score(x):
            name = (x.get("app_name") or "").lower()
            if name.startswith(q_low):
                return 0
            if any(word.startswith(q_low) for word in name.split()):
                return 1
            return 2

        results.sort(key=score)
        return Response({"results": results})

    def retrieve(self, request, *args, **kwargs):
        # get_object() uses get_queryset() which already filters visibility
        return super().retrieve(request, *args, **kwargs)


class FavoriteAppViewSet(viewsets.ModelViewSet):
    serializer_class = FavoriteAppSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FavoriteApp.objects.filter(user=self.request.user)

    @action(detail=False, methods=["post"], url_path="toggle")
    def toggle(self, request):
        try:
            app_id = request.data.get("app_id")
            module_id = request.data.get("module_id")

            if not app_id and not module_id:
                return Response(
                    {"detail": "app_id or module_id required"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if app_id and module_id:
                return Response(
                    {"detail": "Only one target allowed"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if module_id and not request.user.is_staff:
                return Response(
                    {"detail": "Only admins can favorite modules"},
                    status=status.HTTP_403_FORBIDDEN
                )

            filters = {"user": request.user}

            if app_id:
                # OPTIMIZED: Single query with ownership check
                app = get_object_or_404(App, pk=app_id)

                # Check visibility rules
                if app.is_personal and app.owner_employee != request.user:
                    raise permissions.PermissionDenied(
                        "You cannot favorite this personal system.")

                filters["app_id"] = app_id
            else:
                module = get_object_or_404(SystemModule, pk=module_id)
                filters["module_id"] = module_id

            with transaction.atomic():
                favorite = FavoriteApp.objects.filter(**filters).first()

                if favorite:
                    favorite.delete()
                    return Response({"favorited": False}, status=status.HTTP_200_OK)

                FavoriteApp.objects.create(**filters)
                return Response({"favorited": True}, status=status.HTTP_201_CREATED)

        except permissions.PermissionDenied as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_403_FORBIDDEN
            )
        except Exception as e:
            return Response(
                {
                    "error": str(e),
                    "error_type": e.__class__.__name__,
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class CredentialViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.__class__.__name__ != 'Employee':
            return ExternalAppCredentials.objects.none()
        return ExternalAppCredentials.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return DecryptedCredentialSerializer
        return ExternalAppCredentialsSerializer
