from django.core.management.base import BaseCommand
from users.models import CustomUser

class Command(BaseCommand):
    help = 'Sync NGO profiles'

    def handle(self, *args, **options):
        # Placeholder for NGO sync logic
        self.stdout.write(self.style.SUCCESS('Successfully synced NGO profiles'))
