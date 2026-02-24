from django.contrib import admin
from .models import Notification, ClientNotification, NotificationPreference

admin.site.register(Notification)
admin.site.register(ClientNotification)
admin.site.register(NotificationPreference)
