from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("tours.urls")),
    path("api/", include("content.urls")),
    path("api/", include("enquiry.urls")),
    path("api/", include("accounts.urls")),
    path("api/", include("site_content.urls")),
    path("api/", include("panel.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    # Photos uploaded in the admin (small site: Django serves them itself).
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]
