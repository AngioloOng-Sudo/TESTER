from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone

from .models import AccessLog
from accounts.utils.security import get_client_ip, get_ip_location
from user_agents import parse
import os

CENTRAL_API_SECRET = os.getenv("CENTRAL_API_SECRET")


@api_view(["POST"])
@permission_classes([AllowAny])
def external_system_log(request):
    """
    Logs LOGIN and LOGOUT actions from external systems.
    Requires:
        - X-CENTRAL-SECRET header
        - user_id
        - system_name
        - action (LOGIN or LOGOUT)
        - session_id
    """

    # =====================================================
    # 🔐 VERIFY SHARED SECRETsss
    # =====================================================
    secret = request.headers.get("X-CENTRAL-SECRET")

    if not CENTRAL_API_SECRET or secret != CENTRAL_API_SECRET:
        return Response(
            {"error": "Unauthorized"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # =====================================================
    # 📥 VALIDATE INPUT DATA
    # =====================================================
    user_id = request.data.get("user_id")
    system_name = request.data.get("system_name")
    action = request.data.get("action")
    session_id = request.data.get("session_id")

    if not all([user_id, system_name, action, session_id]):
        return Response(
            {"error": "Missing required fields"},
            status=status.HTTP_400_BAD_REQUEST
        )

    action = action.upper()

    if action not in ["LOGIN", "LOGOUT"]:
        return Response(
            {"error": "Invalid action. Must be LOGIN or LOGOUT."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # =====================================================
    # 🌍 CAPTURE REQUEST META DATA
    # =====================================================
    ip = get_client_ip(request)
    country, city = get_ip_location(ip)

    ua_string = request.META.get("HTTP_USER_AGENT", "")
    ua = parse(ua_string)

    device_info = (
        f"{ua.os.family} {ua.os.version_string} • "
        f"{ua.browser.family} {ua.browser.version_string}"
    )

    # =====================================================
    # 🟢 HANDLE LOGIN
    # =====================================================
    if action == "LOGIN":
        AccessLog.objects.create(
            user_id=user_id,
            system_name=system_name,
            action="LOGIN",
            status="SUCCESS",
            device_info=device_info,
            ip_address=ip,
            country=country,
            city=city,
            session_id=session_id,
        )

        return Response(
            {"message": "External LOGIN logged successfully"},
            status=status.HTTP_200_OK
        )

    # =====================================================
    # 🔴 HANDLE LOGOUT
    # =====================================================
    logout_time = timezone.now()

    # Match correct login session
    last_login = (
        AccessLog.objects
        .filter(
            user_id=user_id,
            system_name=system_name,
            action="LOGIN",
            session_id=session_id
        )
        .order_by("-timestamp")
        .first()
    )

    duration = None

    if last_login:
        duration = int(
            (logout_time - last_login.timestamp).total_seconds()
        )

    AccessLog.objects.create(
        user_id=user_id,
        system_name=system_name,
        action="LOGOUT",
        status="SUCCESS",
        device_info=device_info,
        ip_address=ip,
        country=country,
        city=city,
        duration_seconds=duration,
        session_id=session_id,
    )

    return Response(
        {"message": "External LOGOUT logged successfully"},
        status=status.HTTP_200_OK
    )