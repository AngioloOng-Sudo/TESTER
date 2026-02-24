from django.db import models
from django.conf import settings

class Notification(models.Model):
    message = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    # FIXED: reference the active user model safely
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.message} ({self.created_at})"


class ClientNotification(models.Model):
    message = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    client = models.ForeignKey(
        'accounts.Client',
        on_delete=models.CASCADE,
        related_name='notifications'
    )

    def __str__(self):
        return f"{self.message} ({self.created_at})"


class NotificationPreference(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preference",
    )
    allow_push_notifications = models.BooleanField(
        default=True,
        db_column="allowPushNotifications",
    )
    allow_email_notifications = models.BooleanField(
        default=True,
        db_column="allowEmailNotifications",
    )
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"NotificationPreference(user_id={self.user_id})"
