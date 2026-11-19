from django.urls import path

from . import views

urlpatterns = [
    path("tours/", views.tours, name="tours"),
    path("tours/featured/", views.featured, name="tours-featured"),
    path("tours/<slug:slug>/", views.tour, name="tour"),
    path("destinations/", views.destinations, name="destinations"),
    path("locations/", views.destinations),  # name the current home page already calls
    path("hero-filters/", views.hero_filters, name="hero-filters"),
]
