"""
Microsoft SSO API Views
T-02: Implement Microsoft SSO Backend
T-05: Connect Frontend SSO Button
T-06: Handle Sessions for SSO Users
"""

import os
import secrets
import uuid
from django.shortcuts import redirect
from django.conf import settings
from django.utils import timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from user_agents import parse

from .microsoft_sso import MicrosoftSSOHandler
from .serializers import EmployeeSerializer
from .models import AccessLog
from accounts.utils.security import get_client_ip, get_ip_location


# =====================================================
# MICROSOFT LOGIN INIT
# =====================================================

@api_view(['GET'])
@permission_classes([AllowAny])
def microsoft_login(request):
    try:
        state = secrets.token_urlsafe(32)
        request.session['oauth_state'] = state

        sso_handler = MicrosoftSSOHandler()
        auth_url = sso_handler.get_authorization_url(state=state)

        return redirect(auth_url)

    except Exception as e:
        return Response(
            {'error': f'Failed to initiate Microsoft login: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# =====================================================
# MICROSOFT CALLBACK
# =====================================================

@api_view(['GET'])
@permission_classes([AllowAny])
def microsoft_callback(request):
    try:
        auth_code = request.GET.get('code')
        state = request.GET.get('state')
        error = request.GET.get('error')
        error_description = request.GET.get('error_description')

        frontend_url = os.getenv('FRONTEND_URL', 'http://localhost:3000')

        # Handle Microsoft errors
        if error:
            error_msg = error_description or error
            return redirect(f'{frontend_url}/loginPage?error={error_msg}')

        if not auth_code:
            return redirect(f'{frontend_url}/loginPage?error=No authorization code received')

        # Validate CSRF state
        stored_state = request.session.get('oauth_state')
        if state and stored_state and state != stored_state:
            return redirect(f'{frontend_url}/loginPage?error=Invalid state parameter')

        # Clear state
        request.session.pop('oauth_state', None)

        # Authenticate via Microsoft
        sso_handler = MicrosoftSSOHandler()
        user = sso_handler.authenticate(auth_code)

        # ===============================
        # 🔥 GENERATE SESSION ID
        # ===============================
        session_id = uuid.uuid4()

        # ===============================
        # 🔥 CAPTURE DEVICE + IP INFO
        # ===============================
        ip = get_client_ip(request)
        country, city = get_ip_location(ip)

        ua_string = request.META.get("HTTP_USER_AGENT", "")
        ua = parse(ua_string)

        device_info = f"{ua.os.family} {ua.os.version_string} • {ua.browser.family} {ua.browser.version_string}"

        # ===============================
        # 🔥 CREATE LOGIN ACCESS LOG
        # ===============================
        AccessLog.objects.create(
            user=user,
            action="LOGIN",
            status="SUCCESS",
            device_info=device_info,
            ip_address=ip,
            country=country,
            city=city,
            session_id=session_id,
        )

        # ===============================
        # 🔥 CREATE JWT TOKENS
        # ===============================
        refresh = RefreshToken.for_user(user)
        refresh['user_type'] = 'employee'

        access_token = str(refresh.access_token)
        refresh_token = str(refresh)

        # ===============================
        # 🔥 REDIRECT WITH session_id
        # ===============================
        redirect_url = (
            f"{frontend_url}/auth/callback"
            f"?access={access_token}"
            f"&refresh={refresh_token}"
            f"&session_id={session_id}"
        )

        return redirect(redirect_url)

    except Exception as e:
        return redirect(f'{frontend_url}/loginPage?error={str(e)}')


# =====================================================
# MICROSOFT CONFIG
# =====================================================

@api_view(['GET'])
@permission_classes([AllowAny])
def microsoft_config(request):
    return Response({
        'client_id': os.getenv('AZURE_AD_CLIENT_ID'),
        'tenant_id': os.getenv('AZURE_AD_TENANT_ID'),
        'redirect_uri': os.getenv('AZURE_AD_REDIRECT_URI'),
        'authority': f"https://login.microsoftonline.com/{os.getenv('AZURE_AD_TENANT_ID')}"
    })