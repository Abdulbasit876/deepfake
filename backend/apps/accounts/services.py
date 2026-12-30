from django.contrib.auth import authenticate
from django.db import transaction
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .selectors import get_user_by_email
from .validators import normalize_email


def issue_tokens_for_user(user: User) -> tuple[str, str]:
    refresh = RefreshToken.for_user(user)
    refresh['role'] = user.role
    return str(refresh.access_token), str(refresh)


@transaction.atomic
def register_user(*, full_name: str, email: str, password: str) -> tuple[User, str, str]:
    normalized = normalize_email(email)
    user = User.objects.create_user(
        email=normalized,
        full_name=full_name.strip(),
        password=password,
        role=User.Role.USER,  # Always USER — never trust client-supplied role
    )
    access, refresh = issue_tokens_for_user(user)
    return user, access, refresh


def authenticate_user(*, request, email: str, password: str) -> tuple[User, str, str]:
    normalized = normalize_email(email)
    existing = get_user_by_email(normalized)

    if existing and not existing.is_active and existing.check_password(password):
        raise AuthenticationFailed('Your account is inactive. Please contact support.')

    user = authenticate(request=request, email=normalized, password=password)
    if user is None:
        raise AuthenticationFailed('Invalid email or password.')

    if not user.is_active:
        raise AuthenticationFailed('Your account is inactive. Please contact support.')

    access, refresh = issue_tokens_for_user(user)
    return user, access, refresh


def refresh_user_tokens(raw_refresh: str | None) -> tuple[User, str, str]:
    if not raw_refresh:
        raise AuthenticationFailed('Refresh token cookie is missing.')

    try:
        token = RefreshToken(raw_refresh)
    except TokenError as exc:
        raise AuthenticationFailed('Refresh token is invalid or expired.') from exc

    user_id = token.get('user_id')
    user = User.objects.filter(id=user_id).first()
    if user is None or not user.is_active:
        raise AuthenticationFailed('Account is unavailable or inactive.')

    try:
        token.blacklist()
    except TokenError:
        pass

    access, new_refresh = issue_tokens_for_user(user)
    return user, access, new_refresh


def logout_user(raw_refresh: str | None) -> None:
    if not raw_refresh:
        return
    try:
        RefreshToken(raw_refresh).blacklist()
    except TokenError:
        # Already invalid/blacklisted — clearing cookie is still idempotent
        pass


def update_user_profile(user: User, *, full_name: str) -> User:
    user.full_name = full_name.strip()
    user.full_clean()
    user.save(update_fields=['full_name', 'updated_at'])
    return user


def _blacklist_all_user_tokens(user: User) -> None:
    for outstanding in OutstandingToken.objects.filter(user=user):
        BlacklistedToken.objects.get_or_create(token=outstanding)


@transaction.atomic
def change_user_password(user: User, *, current_password: str, new_password: str) -> None:
    if not user.check_password(current_password):
        raise ValidationError({'current_password': ['Current password is incorrect.']})

    user.set_password(new_password)
    user.save(update_fields=['password', 'updated_at'])
    _blacklist_all_user_tokens(user)

