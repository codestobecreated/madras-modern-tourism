from django.conf import settings
from django.contrib import admin
from django.utils.html import format_html

from .models import Destination, ItineraryDay, RateRow, Tour, TourImage, TourNote, TripType

admin.site.site_header = "Madras Modern Tourism"
admin.site.site_title = "MMT Admin"
admin.site.index_title = "Website content"


def thumb(obj):
    url = obj.image.url if obj.image else obj.image_path
    if url and url.startswith("/") and not obj.image:
        url = settings.FRONTEND_URL + url  # a photo that lives on the website
    return format_html('<img src="{}" style="height:40px;border-radius:6px">', url) if url else "-"


thumb.short_description = "Photo"


class ItineraryInline(admin.StackedInline):
    model = ItineraryDay
    extra = 0
    fields = [("day", "title"), "points"]


class GalleryInline(admin.TabularInline):
    model = TourImage
    extra = 0
    fields = [thumb, "image", "image_path", "order"]
    readonly_fields = [thumb]


class RateInline(admin.TabularInline):
    model = RateRow
    extra = 0
    fields = ["table", "note", "pax", "label", "price", "order"]


class NoteInline(admin.StackedInline):
    model = TourNote
    extra = 0
    fields = [("title", "order"), "items"]


@admin.register(Tour)
class TourAdmin(admin.ModelAdmin):
    list_display = ["title", thumb, "destination", "price_text", "is_published",
                    "show_on_tours_page", "show_in_destination_list", "show_in_search", "is_featured", "order"]
    # Tick or untick a section straight from the package list.
    list_editable = ["is_published", "show_on_tours_page", "show_in_destination_list", "show_in_search", "is_featured", "order"]
    list_filter = ["is_published", "is_featured", "destination", "trip_type", "currency"]
    search_fields = ["title", "location", "destination__name"]
    prepopulated_fields = {"slug": ["title"]}
    save_on_top = True
    fieldsets = [
        ("Show on website (tick where this package should appear)", {
            "fields": [("is_published", "show_on_tours_page", "show_in_destination_list", "show_in_search", "is_featured"), "order"],
        }),
        ("Tour card", {
            "fields": [
                "title", "slug", ("destination", "trip_type"), "location", "short_text",
                ("image", "image_path"), ("days", "nights", "group_size"),
                ("price", "old_price", "currency"), ("badge", "rating", "reviews"), "video",
            ],
        }),
        ("Package page", {
            "fields": ["overview", "highlights", "includes", "excludes", "hotels"],
        }),
    ]
    inlines = [ItineraryInline, RateInline, GalleryInline, NoteInline]

    @admin.display(description="Price")
    def price_text(self, obj):
        return f"{obj.currency} {obj.price:,}"


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = ["name", thumb, "country", "label", "package_count", "order"]
    list_editable = ["order"]
    search_fields = ["name", "country"]
    prepopulated_fields = {"slug": ["name"]}
    fields = [("name", "slug"), ("country", "label"), ("image", "image_path"), "text", "order"]

    @admin.display(description="Packages")
    def package_count(self, obj):
        return obj.tours.count()


@admin.register(TripType)
class TripTypeAdmin(admin.ModelAdmin):
    list_display = ["name", "icon", "order"]
    list_editable = ["order"]
    prepopulated_fields = {"slug": ["name"]}
    fields = [("name", "slug"), "icon", "text", "order"]
