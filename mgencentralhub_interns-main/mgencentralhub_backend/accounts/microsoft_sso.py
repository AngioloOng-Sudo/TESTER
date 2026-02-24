"""
Microsoft SSO Authentication Handler
Handles OAuth 2.0 / OpenID Connect flow for Microsoft Azure AD authentications
"""

import os
import msal
import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework.exceptions import AuthenticationFailed

User = get_user_model()

# jerwin code:
class MicrosoftSSOHandler:
    """
    Handles Microsoft Azure AD SSO authentication flow
    """
    
    def __init__(self):
        """Initialize MSAL confidential client application"""
        self.client_id = os.getenv('AZURE_AD_CLIENT_ID')
        self.client_secret = os.getenv('AZURE_AD_CLIENT_SECRET')
        self.tenant_id = os.getenv('AZURE_AD_TENANT_ID')
        self.redirect_uri = os.getenv('AZURE_AD_REDIRECT_URI')
        
        # Validate configuration
        if not all([self.client_id, self.client_secret, self.tenant_id, self.redirect_uri]):
            raise ValueError("Missing Azure AD configuration. Check .env file.")
        
        # Authority URL for single-tenant authentication
        self.authority = f"https://login.microsoftonline.com/{self.tenant_id}"
        
        # Scopes for user authentication (User.Read includes profile, email, openid)
        self.scopes = ["User.Read"]
        
        # Initialize MSAL confidential client
        self.msal_app = msal.ConfidentialClientApplication(
            client_id=self.client_id,
            client_credential=self.client_secret,
            authority=self.authority
        )
    
    def get_authorization_url(self, state=None):
        """
        Generate the Microsoft login authorization URL
        
        Args:
            state (str, optional): CSRF protection state parameters
            
        Returns:
            str: Authorization URL to redirect user to
        """
        auth_url = self.msal_app.get_authorization_request_url(
            scopes=self.scopes,
            redirect_uri=self.redirect_uri,
            state=state
        )
        
        # Add prompt=login to force Microsoft login page even if user is already authenticated
        # This prevents auto-login bypass after logout
        separator = "&" if "?" in auth_url else "?"
        auth_url = f"{auth_url}{separator}prompt=login"
        
        return auth_url
    
    def acquire_token_by_auth_code(self, auth_code):
        """
        Exchange authorization code for access token
        
        Args:
            auth_code (str): Authorization code from Microsoft callback
            
        Returns:
            dict: Token response containing access_token, id_token, etc.
            
        Raises:
            AuthenticationFailed: If token acquisition fails
        """
        result = self.msal_app.acquire_token_by_authorization_code(
            code=auth_code,
            scopes=self.scopes,
            redirect_uri=self.redirect_uri
        )
        
        if "error" in result:
            error_description = result.get("error_description", "Unknown error")
            raise AuthenticationFailed(f"Failed to acquire token: {error_description}")
        
        return result
    
    def validate_token_and_get_user_info(self, token_response):
        """
        Validate token and extract user information
        
        Args:
            token_response (dict): Token response from acquire_token_by_auth_code
            
        Returns:
            dict: User information extracted from token
            
        Raises:
            AuthenticationFailed: If validation fails
        """
        # Extract ID token claims (contains user info)
        id_token_claims = token_response.get('id_token_claims', {})
        
        if not id_token_claims:
            raise AuthenticationFailed("No user information in token")
        
        # Validate tenant ID (T-03: Restrict to Microgenesis tenant)
        token_tenant_id = id_token_claims.get('tid')
        if token_tenant_id != self.tenant_id:
            raise AuthenticationFailed(
                "Access denied: Only Microgenesis employees can log in"
            )
        
        # Extract user information
        user_info = {
            'email': id_token_claims.get('email') or id_token_claims.get('preferred_username'),
            'first_name': id_token_claims.get('given_name', ''),
            'last_name': id_token_claims.get('family_name', ''),
            'full_name': id_token_claims.get('name', ''),
            'microsoft_id': id_token_claims.get('oid'),  # Object ID (unique identifier)
            'tenant_id': token_tenant_id,
            'position': id_token_claims.get('jobTitle'),     
            'mobile': id_token_claims.get('mobilePhone'),   
        }
        
        # Validate email exists
        if not user_info['email']:
            raise AuthenticationFailed("No email found in Microsoft account")
        
        return user_info
    
    def get_or_create_user(self, user_info):
        """
        T-04: Link Microsoft login to employee accounts
        Find existing employee by email or auto-create for valid Microgenesis users
        
        Args:
            user_info (dict): User information from Microsoft
            
        Returns:
            User: Django user object
        """
        email = user_info['email'].lower()
        microsoft_id = user_info['microsoft_id']
        first_name = user_info.get('first_name', '')
        last_name = user_info.get('last_name', '')
        full_name = user_info.get('full_name', '')
        
        try:
            # Try to find user by email
            user = User.objects.get(email=email)
            user.position = user_info.get("position")
            user.contact = user_info.get("mobile")
            user.save()

            
            # Link Microsoft ID if not already linked
            if not hasattr(user, 'microsoft_id') or not user.microsoft_id:
                user.microsoft_id = microsoft_id
                user.save()
            
            # Verify Microsoft ID matches (security check)
            elif hasattr(user, 'microsoft_id') and user.microsoft_id != microsoft_id:
                raise AuthenticationFailed(
                    "Microsoft account mismatch. Contact administrator."
                )
            
            return user
            
        except User.DoesNotExist:
            # jerwin code: Auto-create employee account for valid Microgenesis users
            # Since Azure AD already validated they're from Microgenesis tenant,
            # we can trust they're legitimate employees
            
            # Split full name if first/last names not provided
            if not first_name and not last_name and full_name:
                name_parts = full_name.split(' ', 1)
                first_name = name_parts[0]
                last_name = name_parts[1] if len(name_parts) > 1 else ''
            
            # Generate employee_id from email (e.g., itsddev.intern5@mgenesis.com → ITSDDEV.INTERN5)
            employee_id = email.split('@')[0].upper()
            
            # Create new employee account using the manager's create_user method
            user = User.objects.create_user(
                email=email,
                employee_id=employee_id,
                password=None,  # No password needed for SSO users
                first_name=first_name,
                last_name=last_name,
                microsoft_id=microsoft_id,
                system_role='employee',  # Default role
                status='active',  # Default status
                is_active=True,
                position=user_info.get('position'),
                contact=user_info.get('mobile'),
            )
            # jerwin code ends
            
            return user
    
    def authenticate(self, auth_code):
        """
        Complete authentication flow
        
        Args:
            auth_code (str): Authorization code from Microsoft callback
            
        Returns:
            User: Authenticated Django user object
            
        Raises:
            AuthenticationFailed: If any step of authentication fails
        """
        # Step 1: Exchange code for token
        token_response = self.acquire_token_by_auth_code(auth_code)
        
        # Step 2: Validate token and extract user info
        user_info = self.validate_token_and_get_user_info(token_response)
        
        # Step 3: Get or create user (T-04)
        user = self.get_or_create_user(user_info)
        
        return user

# jerwin code end
