from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from rest_framework.exceptions import AuthenticationFailed
from accounts.models import Client, Employee


class MultiUserTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = "email"

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # REQUIRED claims for MultiUserJWTAuthentication
        token["user_id"] = user.id

        if isinstance(user, Employee):
            token["user_type"] = "employee"
            token["system_role"] = user.system_role
        elif isinstance(user, Client):
            token["user_type"] = "client"
        else:
            token["user_type"] = "unknown"

        return token

    def validate(self, attrs):
        request = self.context.get("request")

        email = attrs.get("email")
        password = attrs.get("password")

        if not email or not password:
            raise AuthenticationFailed("Email and password are required")

        try:
            user = authenticate(request=request, email=email, password=password)
        except Exception as e:
            print(f"❌ Authentication error: {str(e)}")
            raise AuthenticationFailed(f"Authentication failed: {str(e)}")

        if not user:
            raise AuthenticationFailed("Invalid email or password")

        if not user.is_active:
            raise AuthenticationFailed("This account is disabled.")

        try:
            refresh = self.get_token(user)
        except Exception as e:
            print(f"❌ Token generation error: {str(e)}")
            raise AuthenticationFailed(f"Token generation failed: {str(e)}")

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "email": user.email,
                "user_type": refresh.get("user_type"),
                "system_role": refresh.get("system_role"),
            },
        }

    # Used by auth_views for logging
    def get_user_from_request(self, request):
        email = request.data.get("email")
        password = request.data.get("password")
        return authenticate(request=request, email=email, password=password)
