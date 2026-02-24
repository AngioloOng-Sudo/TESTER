# views.py
from rest_framework import viewsets, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.views import APIView
from rest_framework.response import Response
from notifications.models import Notification
from .models import Employee, Department, JobTitle, Client, Role
from .models import AccessLog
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
