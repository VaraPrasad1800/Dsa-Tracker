from django.core.management.base import BaseCommand
from django.core.management import call_command


class Command(BaseCommand):
    help = 'Clean up expired or blacklisted refresh tokens using SimpleJWT flushexpiredtokens.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--days',
            type=int,
            default=30,
            help='Retention period in days (retained for backward compatibility)'
        )

    def handle(self, *args, **options):
        call_command('flushexpiredtokens')
        self.stdout.write(self.style.SUCCESS('Successfully flushed expired tokens.'))
