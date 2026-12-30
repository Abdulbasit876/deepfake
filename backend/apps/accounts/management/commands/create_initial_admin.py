import getpass
import os

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError

from apps.accounts.models import User


class Command(BaseCommand):
    help = (
        'Create the initial ADMIN account from environment variables '
        '(INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_PASSWORD, INITIAL_ADMIN_NAME) '
        'or interactively via --interactive. Never hardcodes credentials.'
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--interactive',
            action='store_true',
            help='Prompt for admin name, email, and password securely.',
        )

    def handle(self, *args, **options):
        if options['interactive']:
            full_name = input('Admin full name: ').strip()
            email = input('Admin email: ').strip().lower()
            password = getpass.getpass('Admin password: ')
            confirm = getpass.getpass('Confirm password: ')
            if password != confirm:
                raise CommandError('Passwords do not match.')
        else:
            full_name = os.getenv('INITIAL_ADMIN_NAME', '').strip()
            email = os.getenv('INITIAL_ADMIN_EMAIL', '').strip().lower()
            password = os.getenv('INITIAL_ADMIN_PASSWORD', '')

        if not full_name or not email or not password:
            raise CommandError(
                'Missing admin details. Set INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL, '
                'and INITIAL_ADMIN_PASSWORD in your environment, or pass --interactive.'
            )

        if User.objects.filter(email=email).exists():
            self.stdout.write(self.style.WARNING(f'Admin account already exists for {email}. Skipping.'))
            return

        candidate = User(email=email, full_name=full_name, role=User.Role.ADMIN)
        try:
            validate_password(password, user=candidate)
        except ValidationError as exc:
            raise CommandError('; '.join(exc.messages))

        admin_user = User.objects.create_admin(
            email=email,
            full_name=full_name,
            password=password,
        )
        self.stdout.write(self.style.SUCCESS(f'Initial ADMIN created: {admin_user.email}'))

