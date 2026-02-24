from rest_framework import serializers
from .models import Notification, ClientNotification, NotificationPreference

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ("id", "message", "created_at", "is_read")
        read_only_fields = ("id", "created_at")


class ClientNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClientNotification
        fields = ("id", "message", "created_at", "is_read")
        read_only_fields = ("id", "created_at")


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    allowPushNotifications = serializers.BooleanField(source="allow_push_notifications")
    allowEmailNotifications = serializers.BooleanField(source="allow_email_notifications")

    class Meta:
        model = NotificationPreference
        fields = (
            "id",
            "allowPushNotifications",
            "allowEmailNotifications",
            "updated_at",
        )
        read_only_fields = ("id", "updated_at")
