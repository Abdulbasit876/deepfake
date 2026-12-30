from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers


def normalize_email(value: str) -> str:
    return value.strip().lower()


def validate_full_name(value: str) -> str:
    cleaned = value.strip()
    if len(cleaned) < 2:
        raise serializers.ValidationError('Full name must be at least 2 characters.')
    return cleaned


def validate_password_strength(password: str, user=None) -> str:
    try:
        validate_password(password, user=user)
    except DjangoValidationError as exc:
        raise serializers.ValidationError(list(exc.messages))
    return password


def validate_passwords_match(password: str, confirm_password: str, field: str = 'confirm_password') -> None:
    if password != confirm_password:
        raise serializers.ValidationError({field: ['Passwords do not match.']})

