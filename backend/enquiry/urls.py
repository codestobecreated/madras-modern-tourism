from django.urls import path

from . import views

urlpatterns = [
    path("enquiry/<slug:category>/", views.submit, name="enquiry-submit"),
]
