from rest_framework import serializers
from .models import App, ExternalAppCredentials, FavoriteApp
from accounts.models import Department


class AppSerializer(serializers.ModelSerializer):
    displayStatus = serializers.SerializerMethodField()
    title = serializers.CharField(write_only=True, required=False)
    url = serializers.URLField(write_only=True, required=False)

    accessDepartments = serializers.ListField(
        child=serializers.CharField(),
        write_only=True,
        required=False,
        allow_null=True,
        allow_empty=True
    )

    isFavorite = serializers.SerializerMethodField()
    system_icon_url = serializers.URLField(required=False, allow_null=True)
    system_icon_path = serializers.CharField(required=False, allow_null=True)
    is_under_maintenance = serializers.SerializerMethodField()

    # REMOVED: accessRoles - No longer needed
    # REMOVED: allowed_roles - No longer used for RBAC

    # Keep allowed_departments for metadata/grouping only
    department_names = serializers.SerializerMethodField()

    is_personal = serializers.BooleanField(read_only=True)
    owner_employee_id = serializers.IntegerField(
        source='owner_employee.id',
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = App
        fields = [
            'id', 'title', 'url', 'accessDepartments', 'app_name', 'app_url',
            'description', 'system_logo', 'is_personal', 'owner_employee_id',
            'status', 'status_custom_label', 'status_description',  'displayStatus', 'icon_name',
            'color', 'is_active', 'created_at', 'updated_at', 'scheduled_at',
            'isFavorite', 'is_under_maintenance',
            'allowed_departments',  # Keep for metadata
            'department_names', 'system_icon_url', 'system_icon_path'
        ]
        extra_kwargs = {
            'app_name': {'required': False},
            'app_url': {'required': False},
            'system_logo': {'required': False},
            'icon_name': {'required': False},
            'color': {'required': False},
            # Allow writes for metadata
            'allowed_departments': {'read_only': False},
        }
        read_only_fields = [
            'id', 'isFavorite', 'is_under_maintenance', 'is_personal', 'owner_employee']

    def get_isFavorite(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user.is_authenticated:
            return FavoriteApp.objects.filter(user=request.user, app=obj).exists()
        return False

    def get_is_under_maintenance(self, obj):
        return obj.status == 'maintenance'

    def get_displayStatus(self, obj):
        return obj.status_display()

    def get_department_names(self, obj):
        if not obj.allowed_departments:
            return []
        return list(Department.objects.filter(slug__in=obj.allowed_departments).values_list('name', flat=True))

    def validate(self, data):
        # Alignment check for 'Others' status
        status = data.get('status', getattr(self.instance, 'status', None))
        custom_label = data.get('status_custom_label', getattr(
            self.instance, 'status_custom_label', None))
        status_description = data.get('status_description', getattr(
            self.instance, 'status_description', None))

        custom_label = (custom_label or "").strip()
        status_description = (status_description or "").strip()

        if status in ['maintenance', 'coming_soon', 'others'] and not status_description:
            raise serializers.ValidationError(
                {"status_description": "Status description is required for unavailable systems."})

        if status == 'others' and not custom_label:
            raise serializers.ValidationError(
                {"status_custom_label": "Custom label required for 'Others' status."})

        # Ownership protection
        for forbidden in ['is_personal', 'owner_employee', 'owner_employee_id']:
            if forbidden in self.initial_data:
                raise serializers.ValidationError(
                    {forbidden: "This field is managed by the system."})

        # Sync is_active and status
        if 'status' in data:
            data['is_active'] = (data['status'] == 'active')

        return data

    def create(self, validated_data):
        validated_data['app_name'] = validated_data.pop(
            "title", validated_data.get('app_name'))
        validated_data['app_url'] = validated_data.pop(
            "url", validated_data.get('app_url'))
        depts = validated_data.pop("accessDepartments", None)
        if depts is not None:
            validated_data["allowed_departments"] = depts
        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Process title/url/departments mapping
        if "title" in validated_data:
            instance.app_name = validated_data.pop("title")
        if "url" in validated_data:
            instance.app_url = validated_data.pop("url")

        depts = validated_data.pop("accessDepartments", None)
        if depts is not None:
            instance.allowed_departments = depts

        # Status Logic Sync
        if 'status' in validated_data:
            instance.status = validated_data.get('status')
            instance.is_active = (instance.status == 'active')
            validated_data.pop('status')

        return super().update(instance, validated_data)


class PersonalAppSerializer(serializers.ModelSerializer):
    title = serializers.CharField(write_only=True, required=False)
    url = serializers.URLField(write_only=True, required=False)
    isActive = serializers.SerializerMethodField()
    isUnderMaintenance = serializers.SerializerMethodField()

    is_personal = serializers.BooleanField(read_only=True)
    owner_employee_id = serializers.IntegerField(
        source='owner_employee.id', read_only=True)

    class Meta:
        model = App
        fields = [
            "id", "title", "url", "app_name", "app_url", "description",
            "icon_name", "color", "system_icon_url", "system_icon_path",
            "status", "status_custom_label", "status_description", "is_active", "isActive",
            "isUnderMaintenance", "created_at", "updated_at", "is_personal", "owner_employee_id"
        ]
        read_only_fields = [
            "id", "isActive", "isUnderMaintenance", "is_personal", "owner_employee_id"]

    def get_isActive(self, obj):
        return obj.is_active

    def get_isUnderMaintenance(self, obj):
        return obj.status == 'maintenance'

    def validate(self, data):
        request = self.context.get("request")
        if self.instance and self.instance.owner_employee != request.user:
            raise serializers.ValidationError(
                "You can only edit your own personal systems")

        status = data.get('status', getattr(self.instance, 'status', None))
        label = data.get('status_custom_label', getattr(
            self.instance, 'status_custom_label', None))
        status_description = data.get('status_description', getattr(
            self.instance, 'status_description', None))

        label = (label or "").strip()
        status_description = (status_description or "").strip()

        if status in ['maintenance', 'coming_soon', 'others'] and not status_description:
            raise serializers.ValidationError(
                {"status_description": "Status description is required for unavailable systems."})

        if status == 'others' and not label:
            raise serializers.ValidationError(
                {"status_custom_label": "Label required for 'Others' status."})
        return data


class FavoriteAppSerializer(serializers.ModelSerializer):
    app = AppSerializer(read_only=True)
    module = serializers.SerializerMethodField()

    class Meta:
        model = FavoriteApp
        fields = ["id", "app", "module"]

    def get_module(self, obj):
        if obj.module:
            return {"id": obj.module.id, "code": obj.module.code, "name": obj.module.name}
        return None


class ExternalAppCredentialsSerializer(serializers.ModelSerializer):
    external_app_password = serializers.CharField(write_only=True)

    class Meta:
        model = ExternalAppCredentials
        fields = ['id', 'app', 'external_app_username',
                  'external_app_password']

    def create(self, validated_data):
        request = self.context.get("request")

        # Map frontend → model fields
        app_name = validated_data.pop("title", None)
        app_url = validated_data.pop("url", None)

        if app_name:
            validated_data["app_name"] = app_name
        if app_url:
            validated_data["app_url"] = app_url

        return super().create(validated_data)


class DecryptedCredentialSerializer(serializers.ModelSerializer):
    external_app_password = serializers.CharField()

    class Meta:
        model = ExternalAppCredentials
        fields = ['id', 'app', 'external_app_username',
                  'external_app_password']
