from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    PermissionsMixin,
    BaseUserManager,
    Group,
    Permission,
)
from django.utils import timezone
from django.utils.text import slugify

# =====================================================
# LOOKUP TABLES
# =====================================================

class Department(models.Model):
    name = models.CharField(max_length=100)
    # jerwin code: Added slug field for RBAC URL-friendly identifiers
    slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)
    # jerwin code end

    def save(self, *args, **kwargs):
        if not self.slug and self.name:
            base_slug = slugify(self.name) or "department"
            slug_candidate = base_slug
            counter = 1

            while Department.objects.filter(slug=slug_candidate).exclude(pk=self.pk).exists():
                slug_candidate = f"{base_slug}-{counter}"
                counter += 1

            self.slug = slug_candidate

        super().save(*args, **kwargs)


    def __str__(self):
        return self.name

# jerwin code: Restored JobTitle model for employee job titles
class JobTitle(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)

    def __str__(self):
        return self.name
# jerwin code end

# jerwin code: New Role model for custom employee roles (RBAC)
class Role(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, blank=True, null=True)

    def __str__(self):
        return self.name
# jerwin code end

# =====================================================
# EMPLOYEE MANAGER
# =====================================================

class EmployeeManager(BaseUserManager):
    def create_user(self, email, employee_id, password=None, **extra_fields):
        if not email:
            raise ValueError("Users must have an email address")

        email = self.normalize_email(email)
        user = self.model(email=email, employee_id=employee_id, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, employee_id, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("system_role", "admin")
        return self.create_user(email, employee_id, password, **extra_fields)


# =====================================================
# EMPLOYEE MODEL (SYSTEM USERS)
# =====================================================

class Employee(AbstractBaseUser, PermissionsMixin):
    employee_id = models.CharField(max_length=50, unique=True)
    email = models.EmailField(unique=True)

    first_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100)
    extension = models.CharField(max_length=10, blank=True, null=True)
    birth_date = models.DateField(null=True, blank=True)
    contact = models.CharField(max_length=20, blank=True, null=True)
    position = models.CharField(max_length=150, blank=True, null=True)

    profile_picture = models.URLField(blank=True, null=True)

    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True)
    # jerwin code: Restored job_title field for employee job titles
    job_title = models.ForeignKey(JobTitle, on_delete=models.SET_NULL, null=True, blank=True)
    # jerwin code: Added roles ManyToMany field for RBAC custom roles
    roles = models.ManyToManyField(Role, blank=True, related_name="employees")
    # jerwin code end

    ROLE_CHOICES = [
        ("admin", "Admin"),
        ("employee", "Employee"),
    ]
    system_role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="employee")

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
    ]
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    # 🔐 PASSWORD RESET FIELDS (ADDED)
    password_reset_otp = models.CharField(max_length=128, blank=True, null=True)
    password_reset_expires = models.DateTimeField(blank=True, null=True)
    otp_attempts = models.IntegerField(default=0)
    last_otp_request = models.DateTimeField(blank=True, null=True)
    password_reset_verified = models.BooleanField(default=False)
    # 🔐 END PASSWORD RESET FIELDS

    # jerwin code: Microsoft SSO Integration (T-04)
    microsoft_id = models.CharField(
        max_length=255, 
        blank=True, 
        null=True, 
        unique=True,
        help_text="Azure AD Object ID for SSO authentication"
    )
    # jerwin code end

    objects = EmployeeManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["employee_id", "first_name", "last_name"]

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    def save(self, *args, **kwargs):
        self.is_staff = self.system_role == "admin"
        self.is_active = self.status == "active"
        super().save(*args, **kwargs)


# =====================================================
# CLIENT MANAGER
# =====================================================

class ClientManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Clients must have an email address")

        email = self.normalize_email(email)
        client = self.model(email=email, **extra_fields)
        client.set_password(password)
        client.save(using=self._db)
        return client


# =====================================================
# CLIENT MODEL (REGISTERED USERS)
# =====================================================

class Client(AbstractBaseUser, PermissionsMixin):
    """
    Public registered users (NOT system employees)
    """

    # 🔥 Fix for permissions clash
    groups = models.ManyToManyField(
        Group,
        related_name="client_users",
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        Permission,
        related_name="client_users_permissions",
        blank=True,
    )

    # ✅ Client ID
    client_id = models.CharField(
        max_length=50,
        unique=True,
        editable=False
    )

    # Core identity
    email = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    
    contact = models.CharField(max_length=20, blank=True, null=True)

    # ✅ Optional profile picture
    profile_picture = models.URLField(blank=True, null=True)

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
    ]
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    # 🔐 PASSWORD RESET FIELDS (ADDED - SAME AS EMPLOYEE)
    password_reset_otp = models.CharField(max_length=128, blank=True, null=True)
    password_reset_expires = models.DateTimeField(blank=True, null=True)
    otp_attempts = models.IntegerField(default=0)
    last_otp_request = models.DateTimeField(blank=True, null=True)
    password_reset_verified = models.BooleanField(default=False)
    # 🔐 END PASSWORD RESET FIELDS

    objects = ClientManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    def __str__(self):
        return f"{self.client_id} - {self.first_name} {self.last_name}"

    def save(self, *args, **kwargs):
        if not self.client_id:
            last = Client.objects.order_by("-id").first()
            next_id = 1 if not last else last.id + 1
            self.client_id = f"CL-{timezone.now().year}-{next_id:05d}"

        self.is_staff = False
        self.is_active = self.status == "active"
        super().save(*args, **kwargs)
        
# =====================================================
# ACCESS LOGS
# =====================================================

class AccessLog(models.Model):
    ACTION_CHOICES = (
        ("LOGIN", "LOGIN"),
        ("LOGOUT", "LOGOUT"),
    )

    STATUS_CHOICES = (
        ("SUCCESS", "SUCCESS"),
        ("FAILURE", "FAILURE"),
    )

    user = models.ForeignKey(
        Employee,  # system users
        on_delete=models.CASCADE,
        related_name="access_logs"
    )

    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    session_id = models.UUIDField(null=True, blank=True, db_index=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    
    system_name = models.CharField(max_length=100, null=True, blank=True)


    device_info = models.CharField(max_length=255)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    failure_reason = models.TextField(null=True, blank=True)
    country = models.CharField(max_length=100, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)


    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.action} - {self.status}"