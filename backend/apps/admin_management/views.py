from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole
from apps.accounts.serializers import UserSerializer


class AdminMeView(APIView):
    """Protected endpoint verifying ADMIN role-based authorization."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        return Response({'admin': UserSerializer(request.user).data}, status=status.HTTP_200_OK)

