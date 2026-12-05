from django.urls import path

from . import views

urlpatterns = [
    path("panel/login/", views.login, name="panel-login"),
    path("panel/me/", views.me, name="panel-me"),
    path("panel/overview/", views.overview, name="panel-overview"),
    path("panel/upload/", views.upload, name="panel-upload"),
    path("panel/destinations/", views.destinations, name="panel-destinations"),
    path("panel/tours/", views.tours, name="panel-tours"),
    path("panel/tours/<int:pk>/", views.tour, name="panel-tour"),
    path("panel/offer/", views.offer, name="panel-offer"),
    path("panel/gallery/", views.gallery, name="panel-gallery"),
    path("panel/gallery/<int:pk>/", views.gallery_photo, name="panel-gallery-photo"),
    path("panel/enquiries/", views.enquiries, name="panel-enquiries"),
    path("panel/enquiries/<int:pk>/", views.enquiry, name="panel-enquiry"),
]
