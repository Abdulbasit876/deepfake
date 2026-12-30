from django.conf import settings
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .cookies import clear_refresh_cookie, set_refresh_cookie
from .serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    UpdateProfileSerializer,
    UserSerializer,
)
from .services import (
    authenticate_user,
    change_user_password,
    logout_user,
    refresh_user_tokens,
    register_user,
    update_user_profile,
)


def _csrf_protected_cookie_action(view):
    """Enforce CSRF token verification when a refresh cookie is used in cookie-based calls."""
    from django.views.decorators.csrf import csrf_protect

    return method_decorator(csrf_protect, name='dispatch')(view)


@method_decorator(ensure_csrf_cookie, name='dispatch')
class CsrfTokenView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'csrfToken': get_token(request)}, status=status.HTTP_200_OK)


@method_decorator(ensure_csrf_cookie, name='dispatch')
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user, access, refresh = register_user(
            full_name=serializer.validated_data['full_name'],
            email=serializer.validated_data['email'],
            password=serializer.validated_data['password'],
        )

        response = Response(
            {
                'user': UserSerializer(user).data,
                'access': access,
                'csrfToken': get_token(request),
            },
            status=status.HTTP_201_CREATED,
        )
        set_refresh_cookie(response, refresh, remember_me=True)
        return response


@method_decorator(ensure_csrf_cookie, name='dispatch')
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user, access, refresh = authenticate_user(
            request=request,
            email=serializer.validated_data['email'],
            password=serializer.validated_data['password'],
        )

        response = Response(
            {
                'user': UserSerializer(user).data,
                'access': access,
                'csrfToken': get_token(request),
            },
            status=status.HTTP_200_OK,
        )
        set_refresh_cookie(
            response,
            refresh,
            remember_me=serializer.validated_data.get('remember_me', True),
        )
        return response


@_csrf_protected_cookie_action
class TokenRefreshCookieView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.AUTH_REFRESH_COOKIE_NAME)
        user, access, new_refresh = refresh_user_tokens(raw_refresh)

        response = Response(
            {
                'user': UserSerializer(user).data,
                'access': access,
            },
            status=status.HTTP_200_OK,
        )
        set_refresh_cookie(response, new_refresh, remember_me=True)
        return response


@_csrf_protected_cookie_action
class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.AUTH_REFRESH_COOKIE_NAME)
        logout_user(raw_refresh)
        response = Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        clear_refresh_cookie(response)
        return response


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'user': UserSerializer(request.user).data}, status=status.HTTP_200_OK)

    def patch(self, request):
        serializer = UpdateProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = update_user_profile(
            request.user,
            full_name=serializer.validated_data['full_name'],
        )
        return Response({'user': UserSerializer(user).data}, status=status.HTTP_200_OK)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={'user': request.user},
        )
        serializer.is_valid(raise_exception=True)
        change_user_password(
            request.user,
            current_password=serializer.validated_data['current_password'],
            new_password=serializer.validated_data['new_password'],
        )
        response = Response(
            {'detail': 'Password changed successfully. Please sign in again.'},
            status=status.HTTP_200_OK,
        )
        clear_refresh_cookie(response)
        return response

