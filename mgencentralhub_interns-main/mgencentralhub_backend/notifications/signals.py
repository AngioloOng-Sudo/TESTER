from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from accounts.models import Employee
from notifications.models import Notification

@receiver(post_save, sender=Employee)
def employee_created_or_updated(sender, instance, created, **kwargs):
    if created:
        message = f"Employee {instance.first_name} {instance.last_name} was added."
    else:
        message = f"Employee {instance.first_name} {instance.last_name} was updated."
    Notification.objects.create(message=message)

@receiver(post_delete, sender=Employee)
def employee_deleted(sender, instance, **kwargs):
    message = f"Employee {instance.first_name} {instance.last_name} was deleted."
    Notification.objects.create(message=message)
