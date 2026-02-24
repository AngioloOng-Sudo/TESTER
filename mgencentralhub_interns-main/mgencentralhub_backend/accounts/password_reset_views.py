import random
import time
from datetime import timedelta
from django.utils import timezone
from django.contrib.auth.hashers import make_password, check_password
from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from .models import Employee, Client
from .services.email_service import send_password_reset_email, send_password_changed_email


def get_user_by_email(email):
    """Unified user lookup - handles both Employee and Client models"""
    email = email.strip().lower()
    
    try:
        user = Employee.objects.get(email=email)
        user_type = "employee"
        return user, user_type
    except Employee.DoesNotExist:
        try:
            user = Client.objects.get(email=email)
            user_type = "client"
            return user, user_type
        except Client.DoesNotExist:
            return None, None


def clear_otp_fields(user):
    """Securely clear all OTP-related fields"""
    user.password_reset_otp = None
    user.password_reset_expires = None
    user.password_reset_verified = False
    user.save()


@api_view(["POST"])
@permission_classes([AllowAny])
def forgot_password(request):
    """
    Request OTP for password reset - Security Hardened
    """
    email = request.data.get("email", "").strip().lower()
    
    if not email:
        return Response(
            {"error": "Email is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # ✅ IP-based rate limiting
    ip_address = request.META.get('REMOTE_ADDR', '')
    cache_key = f"pwd_reset_ip_{ip_address}"
    last_request = cache.get(cache_key)
    
    if last_request:
        time_passed = time.time() - last_request
        if time_passed < 60:  # 60 seconds cooldown
            return Response(
                {"error": f"Please wait {int(60 - time_passed)} seconds before requesting another OTP"},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
    
    try:
        # Lookup user
        user, user_type = get_user_by_email(email)
        
        # ✅ Security: Don't reveal if email exists
        if not user:
            cache.set(cache_key, time.time(), 60)
            return Response(
                {"message": "If an account exists with this email, an OTP will be sent"},
                status=status.HTTP_200_OK
            )
        
        # Check if user can reset password
        if not user.is_active:
            return Response(
                {"error": "Account is inactive. Please contact support"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ✅ Check OTP attempt limits (for wrong OTP entries, not requests)
        if user.otp_attempts >= 5 and user.last_otp_request:
            time_since_last = timezone.now() - user.last_otp_request
            if time_since_last.total_seconds() < 3600:  # 1 hour lock for too many wrong attempts
                return Response(
                    {"error": "Too many failed attempts. Please try again in 1 hour"},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
        
        # ✅ Generate OTP and hash it (CRITICAL FIX)
        otp = str(random.randint(100000, 999999))
        hashed_otp = make_password(otp)  # Hash like a password
        
        # Save OTP to user
        user.password_reset_otp = hashed_otp  # Store HASHED OTP
        user.password_reset_expires = timezone.now() + timedelta(minutes=10)
        user.password_reset_verified = False  # Reset verification flag
        user.last_otp_request = timezone.now()
        user.save()
        
        # Send email
        email_sent = send_password_reset_email(email, otp)
        
        if email_sent:
            cache.set(cache_key, time.time(), 60)  # Store for rate limiting
            return Response({
                "message": "OTP sent to your email",
                "email": email,
                "expires_in": 10  # Minutes
            }, status=status.HTTP_200_OK)
        else:
            # Clear OTP if email failed
            clear_otp_fields(user)
            return Response(
                {"error": "Failed to send email. Please try again"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
            
    except Exception as e:
        print(f"Forgot password error: {e}")
        return Response(
            {"error": "An error occurred. Please try again"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def verify_otp(request):
    """
    Verify OTP - Security Hardened
    """
    email = request.data.get("email", "").strip().lower()
    otp = request.data.get("otp", "").strip()
    
    if not email or not otp:
        return Response(
            {"error": "Email and OTP are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if len(otp) != 6 or not otp.isdigit():
        return Response(
            {"error": "OTP must be 6 digits"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Lookup user
        user, user_type = get_user_by_email(email)
        if not user:
            return Response(
                {"error": "Invalid OTP"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if OTP exists
        if not user.password_reset_otp:
            return Response(
                {"error": "No OTP requested or OTP already used"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check expiration
        if user.password_reset_expires < timezone.now():
            clear_otp_fields(user)
            return Response(
                {"error": "OTP has expired. Please request a new one"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ✅ VERIFY HASHED OTP (CRITICAL FIX)
        if not check_password(otp, user.password_reset_otp):
            # ✅ Increment attempt counter on wrong OTP (CRITICAL FIX)
            user.otp_attempts += 1
            user.save()
            
            if user.otp_attempts >= 5:
                return Response(
                    {"error": "Too many failed attempts. Please request a new OTP"},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
            
            return Response(
                {"error": "Invalid OTP"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ✅ Mark OTP as verified (NEW - Prevents reuse)
        user.password_reset_verified = True
        user.save()
        
        return Response({
            "message": "OTP verified successfully",
            "email": email,
            "verified": True
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Verify OTP error: {e}")
        return Response(
            {"error": "An error occurred"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def reset_password(request):
    """
    Reset password - Security Hardened
    """
    email = request.data.get("email", "").strip().lower()
    otp = request.data.get("otp", "").strip()
    password = request.data.get("password", "")
    confirm_password = request.data.get("confirm_password", "")
    
    # Validation
    if not all([email, otp, password, confirm_password]):
        return Response(
            {"error": "All fields are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if password != confirm_password:
        return Response(
            {"error": "Passwords do not match"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if len(otp) != 6 or not otp.isdigit():
        return Response(
            {"error": "OTP must be 6 digits"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Lookup user
        user, user_type = get_user_by_email(email)
        if not user:
            return Response(
                {"error": "Invalid request"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ✅ Require OTP verification first (NEW - Prevents bypass)
        if not user.password_reset_verified:
            return Response(
                {"error": "OTP must be verified first"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check expiration
        if not user.password_reset_expires or user.password_reset_expires < timezone.now():
            clear_otp_fields(user)
            return Response(
                {"error": "OTP has expired"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ✅ Verify hashed OTP again (double-check)
        if not check_password(otp, user.password_reset_otp):
            user.otp_attempts += 1
            user.save()
            return Response(
                {"error": "Invalid OTP"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # ✅ Validate password strength
        try:
            validate_password(password, user)
        except ValidationError as e:
            return Response(
                {"error": list(e.messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if new password is same as old
        if user.check_password(password):
            return Response(
                {"error": "New password cannot be the same as current password"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Set new password
        user.set_password(password)
        
        # ✅ Clear ALL OTP fields securely
        clear_otp_fields(user)
        user.otp_attempts = 0  # Reset attempt counter
        
        # Save user
        user.save()
        
        # Send confirmation email
        send_password_changed_email(email)
        
        return Response({
            "message": "Password reset successful. You can now login with your new password",
            "success": True
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Reset password error: {e}")
        return Response(
            {"error": "An error occurred while resetting password"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def resend_otp(request):
    """
    Resend OTP - Security Hardened
    """
    email = request.data.get("email", "").strip().lower()
    
    if not email:
        return Response(
            {"error": "Email is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # IP-based rate limiting for resend
    ip_address = request.META.get('REMOTE_ADDR', '')
    resend_cache_key = f"resend_otp_ip_{ip_address}"
    last_resend = cache.get(resend_cache_key)
    
    if last_resend:
        time_passed = time.time() - last_resend
        if time_passed < 30:  # 30 seconds cooldown for resend
            return Response(
                {"error": f"Please wait {int(30 - time_passed)} seconds before resending"},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
    
    try:
        user, user_type = get_user_by_email(email)
        if not user:
            # Don't reveal non-existence
            cache.set(resend_cache_key, time.time(), 30)
            return Response({
                "message": "If an account exists with this email, a new OTP will be sent"
            }, status=status.HTTP_200_OK)
        
        # Check if previous OTP exists and is expired
        if user.password_reset_otp and user.password_reset_expires:
            if user.password_reset_expires > timezone.now():
                time_left = (user.password_reset_expires - timezone.now()).seconds // 60
                return Response(
                    {"error": f"Previous OTP still valid for {time_left} more minutes"},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Call forgot_password logic but with resend flag
        otp = str(random.randint(100000, 999999))
        hashed_otp = make_password(otp)
        
        user.password_reset_otp = hashed_otp
        user.password_reset_expires = timezone.now() + timedelta(minutes=10)
        user.password_reset_verified = False
        user.save()
        
        # Send new OTP
        email_sent = send_password_reset_email(email, otp)
        
        if email_sent:
            cache.set(resend_cache_key, time.time(), 30)
            return Response({
                "message": "New OTP sent to your email",
                "email": email,
                "expires_in": 10
            }, status=status.HTTP_200_OK)
        else:
            clear_otp_fields(user)
            return Response(
                {"error": "Failed to resend OTP"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
            
    except Exception as e:
        print(f"Resend OTP error: {e}")
        return Response(
            {"error": "Failed to resend OTP"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )