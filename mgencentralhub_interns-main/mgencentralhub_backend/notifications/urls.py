from django.urls import path
from .views import (
    NotificationListView,
    NotificationDetailView,
    MarkAllAsReadView,
    BulkDeleteNotificationsView,
    BroadcastNotificationView,
    ClientNotificationListView,
    ClientNotificationDetailView,
    ClientMarkAllAsReadView,
    NotificationPreferenceView,
)

urlpatterns = [
    # Employee notifications
    path("", NotificationListView.as_view(), name="notifications-list"),
    path("<int:pk>/", NotificationDetailView.as_view(), name="notification-detail"),
    path("mark-all-read/", MarkAllAsReadView.as_view(), name="notifications-mark-all"),
    path("bulk-delete/", BulkDeleteNotificationsView.as_view(), name="notifications-bulk-delete"),
    path("broadcast/", BroadcastNotificationView.as_view(), name="broadcast-notification"),
    
    # Client notifications
    path("client/", ClientNotificationListView.as_view(), name="client-notifications-list"),
    path("client/<int:pk>/", ClientNotificationDetailView.as_view(), name="client-notification-detail"),
    path("client/mark-all-read/", ClientMarkAllAsReadView.as_view(), name="client-notifications-mark-all"),
    path("preferences/", NotificationPreferenceView.as_view(), name="notification-preferences"),
]
