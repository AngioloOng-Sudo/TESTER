from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from accounts.models import AccessLog


class Command(BaseCommand):
    help = "Delete access logs older than 90 days"

    def handle(self, *args, **options):
        cutoff_date = timezone.now() - timedelta(days=90)

        deleted_count, _ = AccessLog.objects.filter(
            created_at__lt=cutoff_date
        ).delete()

        self.stdout.write(
            self.style.SUCCESS(
                f"Deleted {deleted_count} access logs older than 90 days."
            )
        )
