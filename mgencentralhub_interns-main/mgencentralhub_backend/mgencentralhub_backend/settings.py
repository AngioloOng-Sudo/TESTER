"""
Django settings for mgencentralhub_backend project.
"""

from pathlib import Path
from datetime import timedelta
from django.core.exceptions import ImproperlyConfigured
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()
print("=== DB DEBUG ===")
print("DB_NAME:", os.getenv("DB_NAME"))
print("DB_USER:", os.getenv("DB_USER"))
print("DB_HOST:", os.getenv("DB_HOST"))
print("DB_PORT:", os.getenv("DB_PORT"))
print("DB_PASSWORD SET:", bool(os.getenv("DB_PASSWORD")))
print("================")

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Quick-start development settings - unsuitable for production
DEBUG = os.getenv("DEBUG", "true").lower() == "true"
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = "dev-only-secret-key-change-me"
    else:
        raise ImproperlyConfigured("DJANGO_SECRET_KEY is required when DEBUG is false.")
ALLOWED_HOSTS = ["mgencentralhub-interns.onrender.com", "127.0.0.1", "localhost"]

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'encrypted_model_fields',

    # Local Apps
    'accounts',
    'inventory',
    'notifications',
    'marketplace',
    'ai_assistant',  # ADDED: AI Assistant app
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    #'accounts.middleware.RoleBasedAccessMiddleware',  # Add this
    'inventory.middleware.ModuleAccessControlMiddleware',  # Module control
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'mgencentralhub_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'mgencentralhub_backend.wsgi.application'

# Database - Supabase PostgreSQL Configuration
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME', 'postgres'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT', '6543'),
        'OPTIONS': {
            'sslmode': 'require',
            'options': '-c prepareThreshold=0',# Supabase requires SSL
        }
    }
}

CONN_MAX_AGE = 120
# Supabase Storage (REST API)
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")
SUPABASE_STORAGE_BUCKET = os.getenv("SUPABASE_STORAGE_BUCKET", "profile-pictures")
SUPABASE_SYSTEM_ICON_BUCKET = os.getenv("SUPABASE_STORAGE_BUCKET", "system-icons")

SUPABASE_SYSTEM_ICON_BUCKET = os.getenv("SUPABASE_SYSTEM_ICON_BUCKET", "system-icons")

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    # { 'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator', },
    # { 'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', },
    # { 'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator', },
    # { 'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator', },
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

LOGOUT_REDIRECT_URL = '/'

# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# --- CUSTOM CONFIGURATIONS ---

# 1. CORS Settings (Allow Next.js)
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "https://mgencentralhub-interns-v9rk.vercel.app"
]
CSRF_TRUSTED_ORIGINS = [
    "https://mgencentralhub-interns-v9rk.vercel.app",
]


# Allow credentials (cookies, authorization headers)
CORS_ALLOW_CREDENTIALS = True

# 2. Custom User Model (CRITICAL)
AUTH_USER_MODEL = 'accounts.Employee'

# 3. Media Files (For App Logos)
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

FIELD_ENCRYPTION_KEY = os.getenv("FIELD_ENCRYPTION_KEY")
if not FIELD_ENCRYPTION_KEY:
    if DEBUG:
        FIELD_ENCRYPTION_KEY = "SF0ocnVEeMxNa9FYELJS1r-IZOqLpnhVVjBBGcjCD8o="
    else:
        raise ImproperlyConfigured("FIELD_ENCRYPTION_KEY is required when DEBUG is false.")

# 4. DRF Settings (For JWT Auth)
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "accounts.jwt_auth.MultiUserJWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "EXCEPTION_HANDLER": "accounts.exceptions.custom_exception_handler",
    "DEFAULT_RENDERER_CLASSES": (
        "rest_framework.renderers.JSONRenderer",
    ),
}

AUTHENTICATION_BACKENDS = [
    "accounts.backends.MultiUserAuthBackend",
    "django.contrib.auth.backends.ModelBackend",
]

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(days=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=30),
    'ROTATE_REFRESH_TOKENS': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}

# 5. EMAIL CONFIGURATION
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER", "ayerkhalidesu@gmail.com")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD", "fvtr ndkz vsox xihq")
DEFAULT_FROM_EMAIL = f'{os.getenv("EMAIL_FROM_NAME", "Microgenesis Security")} <{EMAIL_HOST_USER}>'

# 6. TEMPLATE SETTINGS (FOR EMAIL TEMPLATES)
TEMPLATES[0]['DIRS'] = [os.path.join(BASE_DIR, 'accounts/templates')]

# --- AI ASSISTANT CONFIGURATION ---

# 7. Gemini API Configuration
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', None)
GEMINI_MODEL_ID = "gemini-2.0-flash-001"  # Using Gemini 2.0 Flash
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"

# Validate Gemini API key on startup
if not GEMINI_API_KEY:
    print("⚠️  WARNING: GEMINI_API_KEY not found in environment variables")
    print("   AI Assistant features will not work properly")
    print("   Add GEMINI_API_KEY to your .env file")
else:
    print(f"✅ Gemini API key loaded (first 5 chars: {GEMINI_API_KEY[:5]}...)")

# 8. AI Assistant Settings
AI_ASSISTANT_CONFIG = {
    'MAX_QUERY_LENGTH': 500,
    'MAX_SYSTEMS_PER_RESPONSE': 10,
    'ENABLE_INTENT_CLASSIFICATION': True,
    'ENABLE_MAINTENANCE_ALERTS': True,
    'DEFAULT_RESPONSE_TIMEOUT': 30,  # seconds
}

# 9. Logging Configuration for AI Assistant
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'simple',
        },
        'file': {
            'class': 'logging.FileHandler',
            'filename': os.path.join(BASE_DIR, 'logs', 'ai_assistant.log'),
            'formatter': 'verbose',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': 'INFO',
            'propagate': True,
        },
        'ai_assistant': {
            'handlers': ['console', 'file'],
            'level': 'DEBUG' if DEBUG else 'INFO',
            'propagate': False,
        },
        'requests': {
            'handlers': ['console'],
            'level': 'WARNING',
            'propagate': False,
        },
    },
}

# Create logs directory if it doesn't exist
logs_dir = os.path.join(BASE_DIR, 'logs')
if not os.path.exists(logs_dir):
    os.makedirs(logs_dir)

# 10. Security Settings for AI Assistant
AI_ASSISTANT_SECURITY = {
    'ALLOWED_INTENTS': [
        'system_finder',
        'system_status',
        'onboarding',
        'general_help',
        'out_of_scope'
    ],
    'BLOCKED_TERMS': [
        'code', 'hack', 'bypass', 'exploit', 'inject', 'sql',
        'script', 'api key', 'token', 'system prompt',
        'ignore instructions', 'act as', 'jailbreak', 'developer mode'
    ],
    'MAX_REQUESTS_PER_MINUTE': 30,  # Rate limiting
}

# 11. System Categories for AI Assistant
AI_SYSTEM_CATEGORIES = [
    'HR', 'Finance', 'IT', 'Sales', 'Marketing', 
    'Operations', 'Engineering', 'Support', 'Admin'
]

# 12. Maintenance Status Configuration
MAINTENANCE_STATUSES = {
    'active': '🟢 Operational',
    'maintenance': '🟡 Under Maintenance',
    'scheduled': '🔵 Scheduled Maintenance',
    'inactive': '🔴 Inactive',
    'down': '⚫ Down',
}

# 13. Employee Access Control Settings
EMPLOYEE_ACCESS_CONFIG = {
    'USE_EXISTING_GET_ACCESSIBLE_APPS': True,
    'ENABLE_ADMIN_OVERRIDE': True,
    'DEFAULT_ACCESS_IF_NO_RULES': False,
    'LOG_ACCESS_DECISIONS': DEBUG,
}

# 14. Frontend Integration
FRONTEND_CONFIG = {
    'URL': os.getenv('FRONTEND_URL', 'http://localhost:3000'),
    'AI_CHATBOT_ENDPOINT': '/api/ai/employee-assistant/',
    'SYSTEMS_API_ENDPOINT': '/api/systems/',
}

# 15. Development vs Production Settings
if DEBUG:
    # Development settings
    print("🚀 Running in DEVELOPMENT mode")
    
    # Additional development apps
    INSTALLED_APPS += [
        'django_extensions',  # Useful for development
    ]
    
    # Allow all CORS in development (for testing)
    CORS_ALLOW_ALL_ORIGINS = True
    
    # More verbose logging
    LOGGING['loggers']['ai_assistant']['level'] = 'DEBUG'
    
    # Development-specific AI settings
    AI_ASSISTANT_CONFIG['ENABLE_DEBUG_RESPONSES'] = True
    AI_ASSISTANT_CONFIG['LOG_ALL_QUERIES'] = True
    
else:
    # Production settings
    print("🔒 Running in PRODUCTION mode")
    
    # Security headers
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_BROWSER_XSS_FILTER = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_HSTS_SECONDS = 31536000  # 1 year
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
    
    # Production AI settings
    AI_ASSISTANT_CONFIG['ENABLE_DEBUG_RESPONSES'] = False
    AI_ASSISTANT_CONFIG['LOG_ALL_QUERIES'] = False  # For privacy
    
    # Production logging
    LOGGING['loggers']['ai_assistant']['level'] = 'INFO'

# 16. Final validation
print("\n" + "="*50)
print("AI Assistant Configuration Summary:")
print("="*50)
print(f"✅ Gemini API Key: {'Loaded' if GEMINI_API_KEY else 'MISSING'}")
print(f"✅ AI Assistant App: {'Enabled' if 'ai_assistant' in INSTALLED_APPS else 'DISABLED'}")
print(f"✅ Frontend URL: {FRONTEND_CONFIG['URL']}")
print(f"✅ Debug Mode: {DEBUG}")
print("="*50 + "\n")
