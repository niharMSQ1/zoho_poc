from django.urls import path
from .views import register_view, zoho_url_view, zoho_employee_view

urlpatterns = [
    path('register/', register_view, name='auth_register'),
    path('zoho-url/', zoho_url_view, name='zoho_url'),
    path('zoho-employees/', zoho_employee_view, name='zoho_employees'),
]
