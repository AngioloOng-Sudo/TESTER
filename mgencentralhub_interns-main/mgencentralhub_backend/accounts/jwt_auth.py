# accounts/jwt_auth.py

from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed
from accounts.models import Employee, Client


class MultiUserJWTAuthentication(JWTAuthentication):
    """
    Custom authentication that supports Employee and Client users.
    Expects `user_id` and `user_type` inside JWT payload.
    """

    def get_user(self, validated_token):
        user_id = validated_token.get("user_id")
        user_type = validated_token.get("user_type")

        if not user_id or not user_type:
            raise AuthenticationFailed("Invalid token: missing user information")

        try:
            if user_type == "employee":
                return Employee.objects.get(id=user_id)

            if user_type == "client":
                return Client.objects.get(id=user_id)

            raise AuthenticationFailed("Invalid user type")

        except (Employee.DoesNotExist, Client.DoesNotExist):
            raise AuthenticationFailed("User not found")
