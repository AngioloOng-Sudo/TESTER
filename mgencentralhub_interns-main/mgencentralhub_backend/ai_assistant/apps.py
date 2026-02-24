from django.apps import AppConfig


class AiAssistantConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'ai_assistant'
    
    def ready(self):
        """Initialize app when ready."""
        # Import signals if you have any
        # import ai_assistant.signals
        pass