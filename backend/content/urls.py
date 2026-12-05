from django.urls import path

from . import views

urlpatterns = [
    path("testimonials/", views.testimonials, name="testimonials"),
    path("video-testimonials/", views.video_testimonials, name="video-testimonials"),
    path("offer-banner/", views.offer_banner, name="offer-banner"),
    path("counters/", views.counters, name="counters"),
    path("airline-partners/", views.airline_partners, name="airline-partners"),
    path("gallery/", views.gallery, name="gallery"),
    path("blog/", views.blog, name="blog"),
    path("blog/home/", views.blog_home, name="blog-home"),
    path("blog/<slug:slug>/", views.blog_post, name="blog-post"),
]
