import os
from django.core.exceptions import ImproperlyConfigured

from .base import *  # noqa: F403,F401

DEBUG = False

if not os.getenv('DJANGO_SECRET_KEY') or SECRET_KEY == 'unsafe-dev-only-change-me':  # noqa: F405
    raise ImproperlyConfigured('DJANGO_SECRET_KEY must be set in production.')

if not os.getenv('DATABASE_URL'):
    raise ImproperlyConfigured('DATABASE_URL must be set in production.')

AUTH_REFRESH_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_SECURE = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = 'DENY'

