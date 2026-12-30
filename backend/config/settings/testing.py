from .base import *  # noqa: F403,F401

DEBUG = False
SECRET_KEY = 'test-only-not-for-production-use'

# Isolated in-memory SQLite exclusively for automated tests when Neon DATABASE_URL is not configured.
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': ':memory:',
    }
}

PASSWORD_HASHERS = ['django.contrib.auth.hashers.MD5PasswordHasher']
AUTH_REFRESH_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

