from django.db import models
from django.conf import settings
from accounts.models import Department, JobTitle
from encrypted_model_fields.fields import EncryptedCharField
from django.core.exceptions import ValidationError
from django.utils.html import format_html
from .module_models import SystemModule

# --- App Categories ---


class AppCategory(models.Model):
    name = models.CharField(max_length=100)

    class Meta:
        verbose_name_plural = "App Categories"

    def __str__(self):
        return self.name

# --- Apps Table ---


class App(models.Model):
    # Core Fields
    app_name = models.CharField(max_length=200)
    app_url = models.URLField()
    description = models.TextField(blank=True)
    system_logo = models.ImageField(
        upload_to='app_logos/', blank=True, null=True)
    category = models.ForeignKey(
        AppCategory, on_delete=models.CASCADE, related_name='apps')

    owner_employee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="owned_apps"
    )

    is_personal = models.BooleanField(
        default=False,
        help_text="True if this app is personal to a single employee"
    )

    # Timestamps & Scheduling
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    scheduled_at = models.DateTimeField(
        null=True, blank=True, help_text="Date when the app becomes available")

    # Status Fields
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('maintenance', 'Maintenance'),
        ('coming_soon', 'Coming Soon'),
        ('scheduled', 'Scheduled'),
        ('others', 'Others'),
    ]
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='active')

    status_custom_label = models.CharField(
        max_length=10,
        blank=True,
        null=True,
        help_text="If status is 'Others', specify the label here (e.g., 'Beta', 'Internal')"

    )
    status_description = models.CharField(max_length=20, blank=True, null=True)

    # Presentation Fields
    icon_name = models.CharField(
        max_length=50, default='Globe', help_text="Lucide React Icon Name")
    color = models.CharField(
        max_length=50, default='bg-blue-500', help_text="Tailwind Color Class")
    is_active = models.BooleanField(default=True)

    system_icon_url = models.URLField(blank=True, null=True)
    system_icon_path = models.CharField(max_length=5000, blank=True, null=True)

    # RBAC fields
    allowed_roles = models.JSONField(default=list, blank=True)
    allowed_departments = models.JSONField(default=list, blank=True)

    def status_display(self):
        """Used for Admin columns to show custom labels or default choice labels."""
        if self.status == 'others' and self.status_custom_label:
            return self.status_custom_label
        return self.get_status_display()

    status_display.short_description = 'Status'
    status_display.admin_order_field = 'status'

    def clean(self):
        """Logic-driven validation for status requirements."""
        super().clean()
        if self.status == 'others' and not self.status_custom_label:
            raise ValidationError({
                'status_custom_label': "Please provide a custom label when status is set to 'Others'."
            })
        if self.status == 'scheduled' and not self.scheduled_at:
            raise ValidationError({
                'scheduled_at': "Scheduled status requires a date and time."
            })

    def save(self, *args, **kwargs):
        """Forces the clean method to run before saving to the database."""
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.app_name

# --- App Access Policies ---


class AppAccessPolicy(models.Model):
    app = models.ForeignKey(App, on_delete=models.CASCADE,
                            related_name='access_policies')
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    job_title = models.ForeignKey(
        JobTitle, on_delete=models.CASCADE, null=True, blank=True)

    class Meta:
        verbose_name_plural = "App Access Policies"

    def __str__(self):
        return f"{self.app} Access: {self.department} - {self.job_title if self.job_title else 'All'}"

# --- App Direct Access ---


class AppDirectAccess(models.Model):
    app = models.ForeignKey(App, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL,
                             on_delete=models.CASCADE)

    class Meta:
        verbose_name_plural = "App Direct Access"

# --- External Credentials ---


class ExternalAppCredentials(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='external_credentials')
    app = models.ForeignKey(App, on_delete=models.CASCADE)
    external_app_username = models.CharField(max_length=255)
    external_app_password = EncryptedCharField(max_length=255)

    class Meta:
        verbose_name_plural = "External App Credentials"

# --- Favorites (App or Module) ---


class FavoriteApp(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorite_items'
    )
    app = models.ForeignKey(
        App, on_delete=models.CASCADE, null=True, blank=True)
    module = models.ForeignKey(
        SystemModule, on_delete=models.CASCADE, null=True, blank=True)

    class Meta:
        verbose_name_plural = "Favorite Items"
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'app'], name='unique_user_app_favorite'),
            models.UniqueConstraint(
                fields=['user', 'module'], name='unique_user_module_favorite'),
        ]

    def clean(self):
        """Ensure a favorite points to either an app or a module, but never both/neither."""
        super().clean()
        if not self.app and not self.module:
            raise ValidationError(
                "Favorite must reference an app or a module.")
        if self.app and self.module:
            raise ValidationError(
                "A favorite item cannot reference both an app and a module.")

    def __str__(self):
        target = self.app if self.app else self.module
        return f"{self.user} - {target}"
