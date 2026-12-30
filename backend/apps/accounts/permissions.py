from rest_framework.permissions import BasePermission

from .models import User


class IsAdminRole(BasePermission):
    message = 'Administrator privileges are required to access this resource.'

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and getattr(user, 'role', None) == User.Role.ADMIN
        )


class IsUserRole(BasePermission):
    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and getattr(user, 'role', None) == User.Role.USER
        )

