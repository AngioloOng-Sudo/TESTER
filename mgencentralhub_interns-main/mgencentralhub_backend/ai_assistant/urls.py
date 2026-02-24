# ai_assistant/urls.py
from django.urls import path
from .views import EmployeeAssistantView, test_api_key

urlpatterns = [
    path(
        "employee-assistant/",
        EmployeeAssistantView.as_view(),
        name="employee-assistant",
    ),
    path(
        "test-api-key/",
        test_api_key,
        name="test-api-key",
    ),
]
