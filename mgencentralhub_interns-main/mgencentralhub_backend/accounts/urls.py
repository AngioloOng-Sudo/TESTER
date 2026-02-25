# accounts/urls.py
from django.urls import path, include
from django.conf import settings
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .audit_views import external_system_log

from .views import (
    UserProfileView, 
    EmployeeViewSet, 
    ChangePasswordView,
    DepartmentViewSet, 
    JobTitleViewSet,
    ClientViewSet,
    ClientRegisterAPIView,
    AdminDashboardView,
    EmployeeDashboardView,
    ClientDashboardView,
    DebugUserView,
    RoleViewSet,
    AccessLogListView,
    AdminAnalyticsOverviewView,
    AdminAnalyticsTrendsView,
    AdminAnalyticsSystemsView,
    AdminAnalyticsUsersView,
)

from .password_reset_views import (
    forgot_password,
    verify_otp,
    reset_password,
    resend_otp
)

from accounts.auth_views import (
    MultiUserTokenObtainPairView,
    LogoutView
)

# ✅ Microsoft SSO views
from .microsoft_sso_views import (
    microsoft_login,
    microsoft_callback,
    microsoft_config
)

# -------------------
# Router
# -------------------
router = DefaultRouter()
router.register(r'employees', EmployeeViewSet, basename='employee')
router.register(r'departments', DepartmentViewSet, basename='department')
router.register(r'job-titles', JobTitleViewSet, basename='job-title')
router.register(r'roles', RoleViewSet, basename='role')
router.register(r'clients', ClientViewSet, basename='client')

# -------------------
# URLs
# -------------------
urlpatterns = [
    # 🔐 Authentication
    path("login/", MultiUserTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),

    # 👤 User profile
    path('me/', UserProfileView.as_view(), name='user_profile'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),

    # 👥 Client registration
    path('clients/register/', ClientRegisterAPIView.as_view(), name='client-register'),

    # 📊 Dashboards
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('employee/dashboard/', EmployeeDashboardView.as_view(), name='employee-dashboard'),
    path('client/dashboard/', ClientDashboardView.as_view(), name='client-dashboard'),

    # 🪵 Access logs
    path('admin/access-logs/', AccessLogListView.as_view(), name='access-logs'),

    # 📊 Admin Analytics
    path('admin/analytics/overview/', AdminAnalyticsOverviewView.as_view(), name='admin-analytics-overview'),
    path('admin/analytics/trends/', AdminAnalyticsTrendsView.as_view(), name='admin-analytics-trends'),
    path('admin/analytics/systems/', AdminAnalyticsSystemsView.as_view(), name='admin-analytics-systems'),
    path('admin/analytics/users/', AdminAnalyticsUsersView.as_view(), name='admin-analytics-users'),

    # 🛠 Debug

    # 🔁 Password reset
    path('password/forgot/', forgot_password, name='forgot-password'),
    path('password/verify-otp/', verify_otp, name='verify-otp'),
    path('password/reset/', reset_password, name='reset-password'),
    path('password/resend-otp/', resend_otp, name='resend-otp'),

    # 🪟 Microsoft SSO
    path('microsoft/login/', microsoft_login, name='microsoft-login'),
    path('microsoft/callback/', microsoft_callback, name='microsoft-callback'),
    path('microsoft/config/', microsoft_config, name='microsoft-config'),

    # 📦 API routers
    path('', include(router.urls)),
    path("external/log/", external_system_log),
    
    #
]
if settings.DEBUG:
    urlpatterns += [
        path('debug-user/', DebugUserView.as_view(), name='debug-user'),
    ]


