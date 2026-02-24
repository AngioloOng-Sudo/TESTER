from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.sessions.models import Session
from django.utils import timezone
from accounts.utils.security import get_client_ip, get_ip_location
from user_agents import parse
from django.utils import timezone
import uuid

from .auth_serializers import MultiUserTokenObtainPairSerializer
from .models import AccessLog, Employee


# =====================================================
# LOGIN VIEW — JWT + EMPLOYEE-ONLY LOGIN LOG
# =====================================================

class MultiUserTokenObtainPairView(TokenObtainPairView):
    serializer_class = MultiUserTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        try:
            response = super().post(request, *args, **kwargs)
        except Exception as e:
            print(f"❌ Login error: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response(
                {"detail": f"Login failed: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # Log ONLY if login succeeded AND user is an Employee
        if response.status_code == 200 and "access" in response.data:
            try:
                serializer = self.get_serializer()
                user = serializer.get_user_from_request(request)

                if user:
                    # 🔥 NEW: Get IP and location
                    ip = get_client_ip(request)
                    country, city = get_ip_location(ip)
                    
                    user_agent_string = request.META.get("HTTP_USER_AGENT", "")
                    ua = parse(user_agent_string)

                    device_info = f"{ua.os.family} {ua.os.version_string} • {ua.browser.family} {ua.browser.version_string}"
                    session_id = uuid.uuid4()
                    
                    AccessLog.objects.create(
                        user=user,
                        action="LOGIN",
                        status="SUCCESS",
                        device_info=device_info,
                        ip_address=ip,
                        country=country,
                        city=city,  # 🔥 NEW
                        session_id=session_id,
                    )
                    
                    response.data["session_id"] = str(session_id)
            except Exception as e:
                print(f"⚠️ Warning: Failed to create access log: {str(e)}")
                # Don't fail the login if we can't create the log
                pass

        return response


# =====================================================
# LOGOUT VIEW — EMPLOYEE-ONLY LOGOUT LOG + SESSION DELETION
# =====================================================

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        # Log ONLY employee logouts
        if isinstance(user, Employee):
            # 🔥 NEW: Get IP and location
            ip = get_client_ip(request)
            country, city = get_ip_location(ip)
            user_agent_string = request.META.get("HTTP_USER_AGENT", "")
            ua = parse(user_agent_string)

            device_info = f"{ua.os.family} {ua.os.version_string} • {ua.browser.family} {ua.browser.version_string}"
            session_id = request.data.get("session_id")
            logout_time = timezone.now()
            
            last_login = (
                AccessLog.objects
                .filter(user=user, action="LOGIN", session_id=session_id)
                .order_by("-timestamp")
                .first()
            )

            duration = None
            if last_login:
                duration = int((logout_time - last_login.timestamp).total_seconds())
            
            AccessLog.objects.create(
                user=user,
                action="LOGOUT",
                status="SUCCESS",
                device_info=device_info,
                ip_address=ip,
                country=country,
                city=city,
                duration_seconds=duration,
                session_id=session_id,
            )

        # Delete Django sessions for this user to clear any persistent session data
        try:
            # Iterate through all sessions and delete those belonging to this user
            for session in Session.objects.all():
                session_data = session.get_decoded()
                if session_data.get('_auth_user_id') == str(user.id):
                    session.delete()
        except Exception as e:
            print(f"⚠️ Warning: Failed to delete sessions: {str(e)}")
            # Don't fail the logout if we can't delete sessions

        # Blacklist refresh token if provided
        refresh = request.data.get("refresh")
        if refresh:
            try:
                token = RefreshToken(refresh)
                token.blacklist()
            except Exception:
                pass

        return Response({"message": "Logged out successfully"}, status=status.HTTP_200_OK)