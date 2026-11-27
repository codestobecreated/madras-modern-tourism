from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("tours.urls")),
    path("api/", include("content.urls")),
    path("api/", include("enquiry.urls")),
    path("api/", include("accounts.urls")),
    path("api/", include("site_content.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
