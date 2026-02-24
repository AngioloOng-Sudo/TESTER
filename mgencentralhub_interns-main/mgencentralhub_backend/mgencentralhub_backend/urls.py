from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/inventory/', include('inventory.urls')),
    path("api/notifications/", include("notifications.urls")), 
    path("api/marketplace/", include("marketplace.api.urls")),
    path('api/ai/', include('ai_assistant.urls')),

] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)