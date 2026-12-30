from django.urls import path

from .views import AdminMeView

app_name = 'admin_management'

urlpatterns = [
    path('me/', AdminMeView.as_view(), name='admin_me'),
]

