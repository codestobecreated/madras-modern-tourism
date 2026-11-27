from django.urls import path

from . import views

urlpatterns = [
    path("site/", views.site, name="site"),
    path("legal/<slug:slug>/", views.legal, name="legal"),
]
