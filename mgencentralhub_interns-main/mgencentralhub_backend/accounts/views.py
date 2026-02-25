# views.py
from rest_framework import viewsets, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from notifications.models import Notification
from .models import Employee, Department, JobTitle, Client, Role
from .models import AccessLog
from inventory.models import App
from .serializers import AccessLogSerializer
from .serializers import (
    EmployeeSerializer, 
    DepartmentSerializer, 
    ChangePasswordSerializer,
    JobTitleSerializer,
    RoleSerializer,
    ClientSerializer, 
    ClientRegisterSerializer
)
from .services.supabase_storage import upload_profile_picture, delete_file_by_url


# Import the new permission classes
from .permissions import IsAdminUser, IsEmployee, IsClient

# --- User Profile & Auth Views ---
class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        # Determine which serializer to use based on user type
        if hasattr(request.user, 'client_id'):
            # This is a client
            serializer = ClientSerializer(request.user, context={'request': request})
        else:
            # This is an employee
            serializer = EmployeeSerializer(request.user, context={'request': request})
        return Response(serializer.data)

    def patch(self, request):
        user = request.user
        
        # Security fix: Explicitly reject email modification attempts
        if hasattr(user, 'employee_id'):
            # This is an employee
            if 'email' in request.data and request.data['email'] != user.email:
                return Response(
                    {"error": "Email address cannot be modified. This field is locked for security reasons."},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            if 'employee_id' in request.data and request.data['employee_id'] != user.employee_id:
                return Response(
                    {"error": "Employee ID cannot be modified. This field is locked for security reasons."},
                    status=status.HTTP_403_FORBIDDEN
                )
        else:
            # This is a client - clients can't modify email either
            if 'email' in request.data and request.data['email'] != user.email:
                return Response(
                    {"error": "Email address cannot be modified. This field is locked for security reasons."},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        # Handle file upload for profile picture
        if 'profile_picture' in request.FILES:
            try:
                if user.profile_picture:
                    delete_file_by_url(user.profile_picture)
                uploaded_url, _ = upload_profile_picture(request.FILES['profile_picture'], user)
            except Exception as exc:
                return Response(
                    {"error": "Profile picture upload failed.", "details": str(exc)},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            user.profile_picture = uploaded_url
            user.save(update_fields=["profile_picture"])
            # Return the updated user data with full URL
            if hasattr(user, 'employee_id'):
                serializer = EmployeeSerializer(user, context={'request': request})
            else:
                serializer = ClientSerializer(user, context={'request': request})
            return Response(serializer.data)
        
        # Use appropriate serializer
        if hasattr(user, 'employee_id'):
            serializer = EmployeeSerializer(user, data=request.data, partial=True, context={'request': request})
        else:
            serializer = ClientSerializer(user, data=request.data, partial=True, context={'request': request})
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# --- Debug View (Add this) ---
class DebugUserView(APIView):
    """Debug endpoint to check user permissions and type"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        return Response({
            'user_id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_superuser': getattr(user, 'is_superuser', False),
            'is_staff': getattr(user, 'is_staff', False),
            'system_role': getattr(user, 'system_role', None),
            'has_employee_id': hasattr(user, 'employee_id'),
            'has_client_id': hasattr(user, 'client_id'),
            'employee_id': getattr(user, 'employee_id', None),
            'client_id': getattr(user, 'client_id', None),
            'is_admin_user': IsAdminUser().has_permission(request, self),
            'is_employee': IsEmployee().has_permission(request, self),
            'is_client': IsClient().has_permission(request, self),
            'user_class': user.__class__.__name__,
        })

# --- Management ViewSets ---
class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.all().order_by('-date_joined')
    serializer_class = EmployeeSerializer
    permission_classes = [IsAdminUser]




class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # Use the dedicated serializer for validation
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})

        if serializer.is_valid():
            user = request.user
            old_password = serializer.validated_data.get("old_password")
            new_password = serializer.validated_data.get("new_password")

            # 1. Verify Old Password (Security Check)
            if not user.check_password(old_password):
                # Return 400 Bad Request with a specific error message
                return Response(
                    {"old_password": ["The current password you entered is incorrect."]}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

            # 2. Set New Password & Save (handles hashings)
            user.set_password(new_password)
            user.save()
            
            return Response({"message": "Password updated successfully. Session invalidated."}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
# ================= CLIENT VIEWS ================= #
class ClientRegisterAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ClientRegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Client registered successfully"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all().order_by("-date_joined")
    serializer_class = ClientSerializer
    permission_classes = [IsAdminUser]

# ================= ROLE-SPECIFIC VIEWS ================= #
class AdminDashboardView(APIView):
    """View for admin dashboard data"""
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        # Return admin-specific data
        from django.db.models import Count
        from datetime import datetime, timedelta
        
        # Example admin stats
        total_employees = Employee.objects.count()
        total_clients = Client.objects.count()
        active_employees = Employee.objects.filter(status='active').count()
        
        data = {
            'total_employees': total_employees,
            'total_clients': total_clients,
            'active_employees': active_employees,
            'welcome_message': f'Welcome, Admin {request.user.first_name}',
        }
        return Response(data)
    


class EmployeeDashboardView(APIView):
    """View for employee dashboard data"""
    permission_classes = [IsEmployee]
    
    def get(self, request):
        # Return employee-specific data
        data = {
            'welcome_message': f'Employee Dashboard',
            'employee_id': request.user.employee_id,
            'department': request.user.department.name if request.user.department else None,
            'job_title': request.user.job_title.name if request.user.job_title else None,
        }
        return Response(data)

class ClientDashboardView(APIView):
    """View for client dashboard data"""
    permission_classes = [IsClient]
    
    def get(self, request):
        # Return client-specific data
        data = {
            'welcome_message': f'Welcome, {request.user.first_name}',
            'client_id': request.user.client_id,
            'member_since': request.user.date_joined,
        }
        return Response(data)
    
class AccessLogListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        logs = AccessLog.objects.select_related("user").order_by("-created_at")
        serializer = AccessLogSerializer(logs, many=True)
        return Response(serializer.data)
    
# Add this to your views.py after the other views
class DebugUserView(APIView):
    """Debug endpoint to check user permissions and type"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # Test permissions
        is_admin = IsAdminUser().has_permission(request, self)
        is_employee = IsEmployee().has_permission(request, self)
        is_client = IsClient().has_permission(request, self)
        
        return Response({
            'user_id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_superuser': getattr(user, 'is_superuser', False),
            'is_staff': getattr(user, 'is_staff', False),
            'system_role': getattr(user, 'system_role', None),
            'has_employee_id': hasattr(user, 'employee_id'),
            'has_client_id': hasattr(user, 'client_id'),
            'employee_id': getattr(user, 'employee_id', None),
            'client_id': getattr(user, 'client_id', None),
            'is_admin_user': is_admin,
            'is_employee': is_employee,
            'is_client': is_client,
            'user_class': user.__class__.__name__,
            'auth_backends': str(getattr(user, '_auth_backends', [])),
        })

# jerwin code: RBAC ViewSets for managing roles, departments, and job titles
class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all().order_by('name')
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated]

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all().order_by('name')
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]

class JobTitleViewSet(viewsets.ModelViewSet):
    queryset = JobTitle.objects.all().order_by('name')
    serializer_class = JobTitleSerializer
    permission_classes = [permissions.IsAuthenticated]
# jerwin code end


# ================= ADMIN ANALYTICS VIEWS ================= #

class AdminAnalyticsOverviewView(APIView):
    """
    Get overview analytics for admin dashboard.
    Returns most/least used systems, total accesses, active users, etc.
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.db.models import Count, Q
        from django.db.models.functions import TruncDate
        from datetime import timedelta
        from inventory.models import App

        now = timezone.now()
        seven_days_ago = now - timedelta(days=7)
        thirty_days_ago = now - timedelta(days=30)

        # Get all unique system names from logs (last 30 days)
        recent_logs = AccessLog.objects.filter(created_at__gte=thirty_days_ago)

        # Most used system (last 30 days)
        system_usage = recent_logs.values('system_name').annotate(
            total_accesses=Count('id'),
            unique_users=Count('user', distinct=True)
        ).order_by('-total_accesses')

        most_used = None
        least_used = None

        if system_usage:
            # Get most used
            most_used_data = system_usage[0]
            if most_used_data['system_name']:
                # Try to find the corresponding App
                try:
                    app = App.objects.get(app_name=most_used_data['system_name'])
                    most_used = {
                        'id': app.id,
                        'name': most_used_data['system_name'],
                        'total_accesses': most_used_data['total_accesses'],
                        'unique_users': most_used_data['unique_users']
                    }
                except App.DoesNotExist:
                    most_used = {
                        'id': 0,
                        'name': most_used_data['system_name'],
                        'total_accesses': most_used_data['total_accesses'],
                        'unique_users': most_used_data['unique_users']
                    }

            # Get least used (with at least 1 access)
            least_used_data = system_usage.last()
            if least_used_data and least_used_data['system_name']:
                try:
                    app = App.objects.get(app_name=least_used_data['system_name'])
                    least_used = {
                        'id': app.id,
                        'name': least_used_data['system_name'],
                        'total_accesses': least_used_data['total_accesses'],
                        'unique_users': least_used_data['unique_users']
                    }
                except App.DoesNotExist:
                    least_used = {
                        'id': 0,
                        'name': least_used_data['system_name'],
                        'total_accesses': least_used_data['total_accesses'],
                        'unique_users': least_used_data['unique_users']
                    }

        # Total accesses last 7 days
        total_access_last_7_days = AccessLog.objects.filter(
            created_at__gte=seven_days_ago
        ).count()

        # Active users last 30 days (users who accessed at least once)
        active_users_last_30_days = AccessLog.objects.filter(
            created_at__gte=thirty_days_ago
        ).values('user').distinct().count()

        # Systems with zero usage in last 30 days
        # Get all active systems and check which have no logs
        active_systems = App.objects.filter(is_active=True, status='active')
        systems_with_logs = set(
            AccessLog.objects.filter(
                created_at__gte=thirty_days_ago,
                system_name__isnull=False
            ).values_list('system_name', flat=True).distinct()
        )
        
        # Count systems with no usage (only count systems that have been used at least once historically)
        systems_with_zero_usage = 0
        for system in active_systems:
            if system.app_name not in systems_with_logs:
                # This system hasn't been used in the last 30 days
                # Check if it has ever been used
                if not AccessLog.objects.filter(system_name=system.app_name).exists():
                    pass  # Never used, don't count as "zero usage" - it's new
                else:
                    systems_with_zero_usage += 1

        data = {
            'most_used_system': most_used,
            'least_used_system': least_used,
            'total_access_last_7_days': total_access_last_7_days,
            'active_users_last_30_days': active_users_last_30_days,
            'systems_with_zero_usage_last_30_days': systems_with_zero_usage
        }

        return Response(data)


class AdminAnalyticsTrendsView(APIView):
    """
    Get daily usage trends for admin analytics.
    Query param: range (default 30 days)
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.db.models import Count
        from django.db.models.functions import TruncDate
        from datetime import timedelta

        try:
            range_days = int(request.query_params.get('range', 30))
        except ValueError:
            range_days = 30

        now = timezone.now()
        start_date = now - timedelta(days=range_days)

        # Daily total accesses
        daily_usage = AccessLog.objects.filter(
            created_at__gte=start_date
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            count=Count('id')
        ).order_by('date')

        # Daily unique users
        daily_unique_users = AccessLog.objects.filter(
            created_at__gte=start_date
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            count=Count('user', distinct=True)
        ).order_by('date')

        data = {
            'daily_usage': list(daily_usage),
            'daily_unique_users': list(daily_unique_users)
        }

        return Response(data)


class AdminAnalyticsSystemsView(APIView):
    """
    Get system rankings for admin analytics.
    Returns all systems with their usage stats (last 30 days).
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.db.models import Count, Max
        from django.db.models.functions import TruncDate
        from datetime import timedelta

        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)

        # Get system usage stats from last 30 days
        system_stats = AccessLog.objects.filter(
            created_at__gte=thirty_days_ago,
            system_name__isnull=False
        ).values('system_name').annotate(
            total_accesses=Count('id'),
            unique_users=Count('user', distinct=True),
            last_accessed=Max('created_at'),
            days_active=Count(TruncDate('created_at', distinct=True))
        ).order_by('-total_accesses')

        # Get all apps
        apps = {app.app_name: app for app in App.objects.all()}

        systems = []
        for stat in system_stats:
            system_name = stat['system_name']
            app = apps.get(system_name)
            
            avg_daily = None
            if stat['days_active']:
                avg_daily = round(stat['total_accesses'] / stat['days_active'], 2)

            systems.append({
                'id': app.id if app else 0,
                'name': system_name,
                'total_accesses': stat['total_accesses'],
                'unique_users': stat['unique_users'],
                'last_accessed': stat['last_accessed'],
                'avg_daily_usage': avg_daily
            })

        return Response({'systems': systems})


class AdminAnalyticsUsersView(APIView):
    """
    Get user breakdown for admin analytics.
    Returns top active users, least active users, and inactive users.
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.db.models import Count
        from datetime import timedelta

        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)

        # Get all employees with access counts
        user_access_counts = AccessLog.objects.filter(
            created_at__gte=thirty_days_ago
        ).values('user__id', 'user__first_name', 'user__last_name').annotate(
            total_accesses=Count('id')
        ).order_by('-total_accesses')

        # Get all active employees
        active_employees = set(
            Employee.objects.filter(status='active').values_list('id', flat=True)
        )

        # Get users with access in last 30 days
        users_with_access = set(
            AccessLog.objects.filter(
                created_at__gte=thirty_days_ago
            ).values_list('user_id', flat=True).distinct()
        )

        # Categorize users
        top_active_users = []
        least_active_users = []
        inactive_users = []

        # Sort by access count
        sorted_users = sorted(user_access_counts, key=lambda x: x['total_accesses'], reverse=True)

        # Top 5 most active
        for user in sorted_users[:5]:
            top_active_users.append({
                'id': user['user__id'],
                'name': f"{user['user__first_name']} {user['user__last_name']}",
                'total_accesses': user['total_accesses']
            })

        # Least active (bottom 5 with at least 1 access)
        least_active = [u for u in sorted_users if u['total_accesses'] > 0][-5:]
        for user in least_active:
            least_active_users.append({
                'id': user['user__id'],
                'name': f"{user['user__first_name']} {user['user__last_name']}",
                'total_accesses': user['total_accesses']
            })

        # Inactive users (no access in 30 days but are active employees)
        inactive_ids = active_employees - users_with_access
        inactive_employees = Employee.objects.filter(id__in=inactive_ids)[:10]
        for emp in inactive_employees:
            inactive_users.append({
                'id': emp.id,
                'name': f"{emp.first_name} {emp.last_name}",
                'total_accesses': 0
            })

        data = {
            'top_active_users': top_active_users,
            'least_active_users': least_active_users,
            'inactive_users': inactive_users
        }

        return Response(data)
