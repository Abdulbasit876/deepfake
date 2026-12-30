import os
from io import StringIO
from unittest.mock import patch

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from apps.accounts.models import User


class AuthApiTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=True)
        self.register_url = '/api/v1/auth/register/'
        self.login_url = '/api/v1/auth/login/'
        self.logout_url = '/api/v1/auth/logout/'
        self.refresh_url = '/api/v1/auth/token/refresh/'
        self.me_url = '/api/v1/auth/me/'
        self.change_password_url = '/api/v1/auth/change-password/'
        self.admin_me_url = '/api/v1/admin/me/'

        self.valid_payload = {
            'full_name': 'Ayesha Khan',
            'email': '  Ayesha@Example.COM ',
            'password': 'StrongPassword!98',
            'confirm_password': 'StrongPassword!98',
            'terms_accepted': True,
        }

    def _get_csrf(self):
        return self.client.cookies.get('csrftoken').value if 'csrftoken' in self.client.cookies else ''

    def test_register_normalizes_email_hashes_password_and_forces_user_role(self):
        payload = {**self.valid_payload, 'role': 'ADMIN'}  # Attempted privilege escalation
        res = self.client.post(self.register_url, payload, format='json')

        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', res.data)
        self.assertEqual(res.data['user']['email'], 'ayesha@example.com')
        self.assertEqual(res.data['user']['role'], User.Role.USER)
        self.assertIn(settings.AUTH_REFRESH_COOKIE_NAME, res.cookies)
        self.assertTrue(res.cookies[settings.AUTH_REFRESH_COOKIE_NAME]['httponly'])

        user = User.objects.get(email='ayesha@example.com')
        self.assertNotEqual(user.password, self.valid_payload['password'])
        self.assertTrue(user.check_password(self.valid_payload['password']))
        self.assertEqual(user.role, User.Role.USER)
        self.assertFalse(user.is_staff)

    def test_register_rejects_duplicate_email(self):
        User.objects.create_user(
            email='ayesha@example.com',
            full_name='Existing User',
            password='StrongPassword!98',
        )
        res = self.client.post(self.register_url, self.valid_payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', res.data['errors'])

    def test_register_rejects_mismatched_passwords_terms_and_weak_password(self):
        bad_confirm = {**self.valid_payload, 'confirm_password': 'WrongPassword!98'}
        res = self.client.post(self.register_url, bad_confirm, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('confirm_password', res.data['errors'])

        bad_terms = {**self.valid_payload, 'terms_accepted': False}
        res = self.client.post(self.register_url, bad_terms, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('terms_accepted', res.data['errors'])

        weak_pw = {**self.valid_payload, 'password': '123', 'confirm_password': '123'}
        res = self.client.post(self.register_url, weak_pw, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', res.data['errors'])

    def test_login_and_inactive_user_protection(self):
        user = User.objects.create_user(
            email='user@example.com',
            full_name='Demo User',
            password='StrongPassword!98',
        )

        # Wrong password
        res = self.client.post(self.login_url, {'email': 'user@example.com', 'password': 'wrong'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Valid login
        res = self.client.post(
            self.login_url,
            {'email': 'USER@Example.com', 'password': 'StrongPassword!98'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('access', res.data)
        self.assertIn(settings.AUTH_REFRESH_COOKIE_NAME, res.cookies)

        # Inactive user rejected
        user.is_active = False
        user.save()
        res = self.client.post(
            self.login_url,
            {'email': 'user@example.com', 'password': 'StrongPassword!98'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_rotation_and_logout_blacklist(self):
        reg = self.client.post(self.register_url, self.valid_payload, format='json')
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        old_refresh = reg.cookies[settings.AUTH_REFRESH_COOKIE_NAME].value
        csrf = self._get_csrf()

        # Refresh succeeds with CSRF header and rotates cookie
        ref = self.client.post(self.refresh_url, format='json', HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(ref.status_code, status.HTTP_200_OK)
        self.assertIn('access', ref.data)
        new_refresh = ref.cookies[settings.AUTH_REFRESH_COOKIE_NAME].value
        self.assertNotEqual(old_refresh, new_refresh)

        # Logout clears cookie and blacklists current refresh token
        out = self.client.post(self.logout_url, format='json', HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(out.status_code, status.HTTP_200_OK)

        # Refresh after logout fails
        ref_after = self.client.post(self.refresh_url, format='json', HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(ref_after.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_get_patch_and_change_password(self):
        reg = self.client.post(self.register_url, self.valid_payload, format='json')
        access = reg.data['access']
        csrf = self._get_csrf()

        # Unauthenticated denied
        self.assertEqual(self.client.get(self.me_url).status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        get_res = self.client.get(self.me_url)
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data['user']['full_name'], 'Ayesha Khan')

        # PATCH allows full_name only, ignores role escalation
        patch_res = self.client.patch(
            self.me_url,
            {'full_name': 'Ayesha K. Updated', 'role': 'ADMIN'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['user']['full_name'], 'Ayesha K. Updated')
        self.assertEqual(patch_res.data['user']['role'], User.Role.USER)

        # Wrong current password rejected
        bad_pw = self.client.post(
            self.change_password_url,
            {
                'current_password': 'wrong',
                'new_password': 'AnotherStrongPassword!42',
                'confirm_new_password': 'AnotherStrongPassword!42',
            },
            format='json',
        )
        self.assertEqual(bad_pw.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid change password succeeds and invalidates refresh token
        ok_pw = self.client.post(
            self.change_password_url,
            {
                'current_password': 'StrongPassword!98',
                'new_password': 'AnotherStrongPassword!42',
                'confirm_new_password': 'AnotherStrongPassword!42',
            },
            format='json',
        )
        self.assertEqual(ok_pw.status_code, status.HTTP_200_OK)

        ref = self.client.post(self.refresh_url, format='json', HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(ref.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_admin_authorization_and_bootstrap_command(self):
        # Missing env vars fails cleanly
        with patch.dict(os.environ, {}, clear=False):
            os.environ.pop('INITIAL_ADMIN_EMAIL', None)
            os.environ.pop('INITIAL_ADMIN_PASSWORD', None)
            os.environ.pop('INITIAL_ADMIN_NAME', None)
            with self.assertRaises(CommandError):
                call_command('create_initial_admin', stdout=StringIO())

        # Create admin via env vars
        env = {
            'INITIAL_ADMIN_NAME': 'Platform Admin',
            'INITIAL_ADMIN_EMAIL': 'admin@example.com',
            'INITIAL_ADMIN_PASSWORD': 'VeryStrongAdminPassword!2026',
        }
        with patch.dict(os.environ, env, clear=False):
            call_command('create_initial_admin', stdout=StringIO())

        admin = User.objects.get(email='admin@example.com')
        self.assertEqual(admin.role, User.Role.ADMIN)
        self.assertTrue(admin.is_staff)

        # Regular USER cannot access /api/v1/admin/me/
        reg = self.client.post(self.register_url, self.valid_payload, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {reg.data['access']}")
        self.assertEqual(self.client.get(self.admin_me_url).status_code, status.HTTP_403_FORBIDDEN)

        # ADMIN can access /api/v1/admin/me/
        self.client.credentials()
        admin_login = self.client.post(
            self.login_url,
            {'email': 'admin@example.com', 'password': 'VeryStrongAdminPassword!2026'},
            format='json',
        )
        self.assertEqual(admin_login.status_code, status.HTTP_200_OK)
        self.assertEqual(admin_login.data['user']['role'], User.Role.ADMIN)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_login.data['access']}")
        self.assertEqual(self.client.get(self.admin_me_url).status_code, status.HTTP_200_OK)

