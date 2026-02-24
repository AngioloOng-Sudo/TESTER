from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import Notification, ClientNotification, NotificationPreference
from .serializers import (
    NotificationSerializer,
    ClientNotificationSerializer,
    NotificationPreferenceSerializer,
)
from accounts.models import Client, Employee

User = get_user_model()


class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(
            user=request.user
        ).order_by("-created_at")

        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = NotificationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BroadcastNotificationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """Send notification to all users"""
        message = request.data.get("message")
        
        if not message:
            return Response(
                {"error": "Message is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get all users
        all_users = User.objects.all()
        
        # Create notification for each user
        notifications = [
            Notification(user=user, message=message)
            for user in all_users
        ]
        
        created_notifications = Notification.objects.bulk_create(notifications)
        
        return Response(
            {
                "message": "Notification sent to all users",
                "count": len(created_notifications),
                "notification": {
                    "message": message,
                    "recipients": len(created_notifications)
                }
            },
            status=status.HTTP_201_CREATED
        )


class NotificationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            notification = Notification.objects.get(pk=pk, user=request.user)
        except Notification.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        notification.is_read = True
        notification.save()

        serializer = NotificationSerializer(notification)
        return Response(serializer.data)

    def delete(self, request, pk):
        try:
            notification = Notification.objects.get(pk=pk, user=request.user)
        except Notification.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        notification.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MarkAllAsReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({"message": "All notifications marked as read"})


class BulkDeleteNotificationsView(APIView):
    """Bulk delete multiple notifications efficiently"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        notification_ids = request.data.get("notification_ids", [])
        
        if not notification_ids:
            return Response(
                {"error": "notification_ids list is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate that user can only delete their own notifications
        notifications_to_delete = Notification.objects.filter(
            id__in=notification_ids,
            user=request.user
        )
        
        # Count unread notifications that will be deleted
        unread_count = notifications_to_delete.filter(is_read=False).count()
        deleted_count = notifications_to_delete.count()
        
        # Delete all in one query
        notifications_to_delete.delete()
        
        return Response({
            "message": f"Successfully deleted {deleted_count} notification(s)",
            "deleted_count": deleted_count,
            "unread_deleted": unread_count
        }, status=status.HTTP_200_OK)


# --- CLIENT NOTIFICATION VIEWS ---
class ClientNotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            client = Client.objects.get(email=request.user.email)
        except Client.DoesNotExist:
            return Response({"error": "Client not found"}, status=status.HTTP_404_NOT_FOUND)

        notifications = ClientNotification.objects.filter(
            client=client
        ).order_by("-created_at")

        serializer = ClientNotificationSerializer(notifications, many=True)
        return Response(serializer.data)

    def post(self, request):
        try:
            client = Client.objects.get(email=request.user.email)
        except Client.DoesNotExist:
            return Response({"error": "Client not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ClientNotificationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(client=client)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ClientNotificationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            client = Client.objects.get(email=request.user.email)
            notification = ClientNotification.objects.get(pk=pk, client=client)
        except (Client.DoesNotExist, ClientNotification.DoesNotExist):
            return Response({"error": "Not found"}, status=404)

        notification.is_read = True
        notification.save()

        serializer = ClientNotificationSerializer(notification)
        return Response(serializer.data)

    def delete(self, request, pk):
        try:
            client = Client.objects.get(email=request.user.email)
            notification = ClientNotification.objects.get(pk=pk, client=client)
        except (Client.DoesNotExist, ClientNotification.DoesNotExist):
            return Response({"error": "Not found"}, status=404)

        notification.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ClientMarkAllAsReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        try:
            client = Client.objects.get(email=request.user.email)
        except Client.DoesNotExist:
            return Response({"error": "Client not found"}, status=status.HTTP_404_NOT_FOUND)

        ClientNotification.objects.filter(client=client, is_read=False).update(is_read=True)
        return Response({"message": "All notifications marked as read"})


class NotificationPreferenceView(APIView):
    permission_classes = [IsAuthenticated]

    def _validate_employee_user(self, request):
        if not isinstance(request.user, Employee):
            return Response(
                {"error": "Notification preferences are only available for employee users."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return None

    def get(self, request):
        invalid_user_response = self._validate_employee_user(request)
        if invalid_user_response:
            return invalid_user_response

        preference, _ = NotificationPreference.objects.get_or_create(user=request.user)
        serializer = NotificationPreferenceSerializer(preference)
        return Response(serializer.data)

    def patch(self, request):
        invalid_user_response = self._validate_employee_user(request)
        if invalid_user_response:
            return invalid_user_response

        preference, _ = NotificationPreference.objects.get_or_create(user=request.user)
        serializer = NotificationPreferenceSerializer(preference, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
