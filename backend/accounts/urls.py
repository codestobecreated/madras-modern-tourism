from django.urls import path

from . import views

urlpatterns = [
    path("accounts/register/", views.register, name="accounts-register"),
    path("accounts/login/", views.login, name="accounts-login"),
]
