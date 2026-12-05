from django.conf import settings
from django.contrib import admin
from django.utils.html import format_html

from .models import AirlinePartner, BlogPost, Counter, GalleryPhoto, OfferBanner, Testimonial, VideoTestimonial


def preview(file_field, path, height=40):
    url = file_field.url if file_field else path
    if url and url.startswith("/") and not file_field:
        url = settings.FRONTEND_URL + url  # a file that lives on the website
    return format_html('<img src="{}" style="height:{}px;max-width:160px;object-fit:contain;border-radius:6px">', url, height) if url else "-"


def photo_column(file_attr, path_attr):
    @admin.display(description="Photo")
    def column(obj):
        return preview(getattr(obj, file_attr), getattr(obj, path_attr))

    return column


class OrderedAdmin(admin.ModelAdmin):
    list_editable = ["is_active", "order"]
    list_filter = ["is_active"]


@admin.register(Testimonial)
class TestimonialAdmin(OrderedAdmin):
    list_display = ["name", photo_column("photo", "photo_path"), "role", "is_active", "order"]
    search_fields = ["name", "role", "text"]
    fields = [("is_active", "order"), ("name", "role"), ("photo", "photo_path"), "text"]


@admin.register(VideoTestimonial)
class VideoTestimonialAdmin(OrderedAdmin):
    list_display = ["name", photo_column("poster", "poster_path"), "trip", "has_video", "is_active", "order"]
    fields = [("is_active", "order"), ("name", "trip"), ("photo", "photo_path"), ("poster", "poster_path"),
              ("video", "video_path", "duration"), "quote"]

    @admin.display(description="Video", boolean=True)
    def has_video(self, obj):
        return bool(obj.video or obj.video_path)


@admin.register(OfferBanner)
class OfferBannerAdmin(admin.ModelAdmin):
    list_display = ["title", "show_badge"]
    list_editable = ["show_badge"]
    fields = ["tag", "title", "text", "show_badge"]

    def has_add_permission(self, request):
        return not OfferBanner.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Counter)
class CounterAdmin(OrderedAdmin):
    list_display = ["label", "value", "suffix", "decimals", "icon", "is_active", "order"]
    fields = [("is_active", "order"), "label", ("value", "suffix", "decimals"), "icon"]


@admin.register(AirlinePartner)
class AirlinePartnerAdmin(OrderedAdmin):
    list_display = ["name", photo_column("logo", "logo_path"), "is_active", "order"]
    search_fields = ["name"]
    fields = [("is_active", "order"), "name", ("logo", "logo_path")]


@admin.register(GalleryPhoto)
class GalleryPhotoAdmin(OrderedAdmin):
    list_display = ["__str__", photo_column("image", "image_path"), "destination", "is_active", "order"]
    list_filter = ["is_active", ("destination", admin.EmptyFieldListFilter), "destination"]
    search_fields = ["caption", "image_path"]
    fields = [("is_active", "order"), ("image", "image_path"), "destination", "caption"]


@admin.register(BlogPost)
class BlogPostAdmin(OrderedAdmin):
    list_display = ["title", photo_column("image", "image_path"), "date", "show_on_home", "is_active", "order"]
    list_editable = ["show_on_home", "is_active", "order"]
    list_filter = ["is_active", "show_on_home"]
    search_fields = ["title", "excerpt", "body"]
    prepopulated_fields = {"slug": ["title"]}
    fields = [("is_active", "show_on_home", "order"), "title", "slug", ("date", "author"), ("image", "image_path"), "excerpt", "body"]
