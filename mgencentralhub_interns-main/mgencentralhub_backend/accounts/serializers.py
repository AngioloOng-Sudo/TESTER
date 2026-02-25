# serializers.py
from rest_framework import serializers
from .models import Employee, Department, JobTitle, Client, Role
from django.contrib.auth.password_validation import validate_password
from .models import AccessLog


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'slug']  # Explicitly include slug
        read_only_fields = ['slug']

class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = '__all__'

class JobTitleSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobTitle
        fields = '__all__'

class EmployeeSerializer(serializers.ModelSerializer):
    # Nested department serializer to return full object with id, name, slug
    # READ
    department = DepartmentSerializer(read_only=True)
    department_name = serializers.ReadOnlyField(source='department.name')

    # WRITE
    department_id = serializers.PrimaryKeyRelatedField(
        queryset=Department.objects.all(),
        source="department",
        write_only=True,
        allow_null=True
    )
    
    job_title_name = serializers.ReadOnlyField(source='job_title.name')
    # jerwin code: Role-related fields for RBAC
    role_names = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='name',
        source='roles'
    )
    role_slugs = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='slug',
        source='roles'
    )
    # jerwin code end

    
    # Return full URL for profile picture
    profile_picture_url = serializers.SerializerMethodField()
    
    # Add these fields to check user type in frontend
    is_superuser = serializers.BooleanField(read_only=True)
    is_staff = serializers.BooleanField(read_only=True)
    
    def get_profile_picture_url(self, obj):
        if obj.profile_picture:
            return obj.profile_picture
        return None

    class Meta:
        model = Employee
        fields = [
            'id', 'employee_id', 'email', 'first_name', 'last_name', 'middle_name', 
            'extension', 'contact', 'birth_date', 'is_superuser', 'is_staff',
            'department', 'department_name', 'department_id', 'job_title', 'job_title_name',
            'roles', 'role_names', 'role_slugs',
            'system_role', 'status', 'is_active', 'password',
            'profile_picture', 'profile_picture_url'
        ]

        extra_kwargs = {'password': {'write_only': True, 'required': False}}
        
        # Security fix: Prevent email and employee_id modification via API
        read_only_fields = (
            'id', 'email', 'employee_id', 'department_name', 
            'job_title_name', 'role_names', 'role_slugs', 'profile_picture_url', 
            'is_superuser', 'is_staff', 'profile_picture'
        )


    def create(self, validated_data):
        # Extract email and employee_id from initial_data since they're read_only
        email = self.initial_data.get('email')
        employee_id = self.initial_data.get('employee_id')
        
        # Validate that required read-only fields are present
        if not email:
            raise serializers.ValidationError({'email': ['Email is required']})
        if not employee_id:
            raise serializers.ValidationError({'employee_id': ['Employee ID is required']})
        
        # Check for duplicate email
        if Employee.objects.filter(email=email).exists():
            raise serializers.ValidationError({'email': ['This email already exists.']})
        
        # Check for duplicate employee_id
        if Employee.objects.filter(employee_id=employee_id).exists():
            raise serializers.ValidationError({'employee_id': ['This Employee ID already exists.']})
        
        # Extract password and roles to handle them separately
        password = validated_data.pop('password', None)
        roles = validated_data.pop('roles', [])
        
        # Use the custom manager's create_user method which handles hashing
        user = Employee.objects.create_user(
            email=email,
            employee_id=employee_id,
            password=password, 
            **validated_data
        )
        
        if roles:
            user.roles.set(roles)
            
        return user

    def update(self, instance, validated_data):
        # Handle password and roles separately
        password = validated_data.pop('password', None)
        roles = validated_data.pop('roles', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
            
        if password:
            instance.set_password(password)
            
        if roles is not None:
            instance.roles.set(roles)
            
        instance.save()
        return instance

        
class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)
    confirm_new_password = serializers.CharField(required=True)

    def validate(self, data):
        # 1. Check if new passwords match
        if data['new_password'] != data['confirm_new_password']:
            raise serializers.ValidationError({"new_password": "The new passwords do not match."})
        
        # 2. Check password strength (Django's core check)
        if 'request' in self.context:
            user = self.context['request'].user
            
            try:
                # Use validate_password to enforce strength rules from settings.py
                validate_password(data['new_password'], user)
            except Exception as e:
                # Returns specific strength requirements error messages to the frontend
                raise serializers.ValidationError({"new_password": list(e)})
        
        return data
    
# ================= CLIENT SERIALIZERS ================= #

class ClientSerializer(serializers.ModelSerializer):
    # Add is_superuser field for consistency (always False for clients)
    is_superuser = serializers.SerializerMethodField()
    profile_picture_url = serializers.SerializerMethodField()
    
    def get_is_superuser(self, obj):
        return getattr(obj, 'is_superuser', False)

    def get_profile_picture_url(self, obj):
        if obj.profile_picture:
            return obj.profile_picture
        return None
    
    class Meta:
        model = Client
        fields = (
            "id",
            "client_id",
            "email",
            "first_name",
            "last_name",
            "contact",
            "profile_picture",
            "profile_picture_url",
            "status",
            "is_active",
            "is_superuser",
            "date_joined",
        )
        read_only_fields = (
            "id", "client_id", "date_joined", "is_superuser", "profile_picture_url", "profile_picture"
        )


class ClientRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = Client
        fields = (
            "id",
            "client_id",
            "email",
            "first_name",
            "last_name",
            "contact",
            "password",
        )
        read_only_fields = ("id", "client_id")

    def create(self, validated_data):
        password = validated_data.pop("password")
        client = Client.objects.create_user(
            password=password,
            **validated_data
        )
        return client
    
    
class AccessLogSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_role = serializers.SerializerMethodField()
    user_profile_picture_url = serializers.SerializerMethodField()
    timestamp = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = AccessLog
        fields = [
            "id",
            "user_name",
            "user_role",
            "user_profile_picture_url",
            "action",
            "status",
            "device_info",
            "country",
            "city",
            "ip_address",
            "failure_reason",
            "timestamp",
        ]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"

    def get_user_role(self, obj):
        return obj.user.system_role

    def get_user_profile_picture_url(self, obj):
        if obj.user.profile_picture:
            return obj.user.profile_picture
        return None


# ================= ANALYTICS SERIALIZERS ================= #

class SystemAnalyticsSerializer(serializers.Serializer):
    """Serializer for system analytics data"""
    id = serializers.IntegerField()
    name = serializers.CharField()
    total_accesses = serializers.IntegerField()
    unique_users = serializers.IntegerField()
    last_accessed = serializers.DateTimeField(allow_null=True)
    avg_daily_usage = serializers.FloatField(allow_null=True)


class OverviewAnalyticsSerializer(serializers.Serializer):
    """Serializer for overview analytics data"""
    most_used_system = SystemAnalyticsSerializer(allow_null=True)
    least_used_system = SystemAnalyticsSerializer(allow_null=True)
    total_access_last_7_days = serializers.IntegerField()
    active_users_last_30_days = serializers.IntegerField()
    systems_with_zero_usage_last_30_days = serializers.IntegerField()


class DailyTrendSerializer(serializers.Serializer):
    """Serializer for daily trend data"""
    date = serializers.DateField()
    count = serializers.IntegerField()


class TrendsAnalyticsSerializer(serializers.Serializer):
    """Serializer for trends analytics data"""
    daily_usage = DailyTrendSerializer(many=True)
    daily_unique_users = DailyTrendSerializer(many=True)


class UserAnalyticsSerializer(serializers.Serializer):
    """Serializer for user analytics data"""
    id = serializers.IntegerField()
    name = serializers.CharField()
    total_accesses = serializers.IntegerField()


class UserBreakdownSerializer(serializers.Serializer):
    """Serializer for user breakdown analytics"""
    top_active_users = UserAnalyticsSerializer(many=True)
    least_active_users = UserAnalyticsSerializer(many=True)
    inactive_users = UserAnalyticsSerializer(many=True)
