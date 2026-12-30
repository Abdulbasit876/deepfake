from rest_framework import serializers

from .models import User
from .selectors import email_exists
from .validators import (
    normalize_email,
    validate_full_name,
    validate_password_strength,
    validate_passwords_match,
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'full_name', 'email', 'role', 'is_active', 'date_joined', 'updated_at')
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=255)
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False)
    terms_accepted = serializers.BooleanField()

    def validate_full_name(self, value: str) -> str:
        return validate_full_name(value)

    def validate_email(self, value: str) -> str:
        normalized = normalize_email(value)
        if email_exists(normalized):
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def validate_terms_accepted(self, value: bool) -> bool:
        if not value:
            raise serializers.ValidationError('You must agree to the Terms of Service.')
        return value

    def validate(self, attrs):
        validate_passwords_match(attrs['password'], attrs['confirm_password'])
        # Temporary unsaved user instance enables UserAttributeSimilarityValidator
        candidate = User(email=attrs['email'], full_name=attrs['full_name'])
        try:
            validate_password_strength(attrs['password'], user=candidate)
        except serializers.ValidationError as exc:
            raise serializers.ValidationError({'password': exc.detail})
        return attrs


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=255)
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    remember_me = serializers.BooleanField(required=False, default=True)

    def validate_email(self, value: str) -> str:
        return normalize_email(value)


class UpdateProfileSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)

    def validate_full_name(self, value: str) -> str:
        return validate_full_name(value)


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, trim_whitespace=False)
    confirm_new_password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        validate_passwords_match(
            attrs['new_password'],
            attrs['confirm_new_password'],
            field='confirm_new_password',
        )
        user = self.context.get('user')
        try:
            validate_password_strength(attrs['new_password'], user=user)
        except serializers.ValidationError as exc:
            raise serializers.ValidationError({'new_password': exc.detail})
        return attrs

