from django.contrib.auth.backends import BaseBackend
from accounts.models import Employee, Client

class MultiUserAuthBackend(BaseBackend):

    def authenticate(self, request, email=None, password=None, **kwargs):
        print("🔥 MultiUserAuthBackend CALLED:", email)

        # Try Employee
        try:
            user = Employee.objects.get(email=email)
            if user.check_password(password):
                print("✅ Authenticated as EMPLOYEE")
                return user
        except Employee.DoesNotExist:
            pass

        # Try Client
        try:
            client = Client.objects.get(email=email)
            if client.check_password(password):
                print("✅ Authenticated as CLIENT")
                return client
        except Client.DoesNotExist:
            pass

        print("❌ No matching user")
        return None
