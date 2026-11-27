from django.contrib import admin

from .models import LegalPage, LegalSection, MenuItem, Office, OfficeHour, SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ["__str__", "email", "phone", "address"]
    fields = ["address", ("email", "phone"), "instagram"]

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Office)
class OfficeAdmin(admin.ModelAdmin):
    list_display = ["name", "city", "whatsapp", "is_active", "order"]
    list_editable = ["is_active", "order"]
    fields = [("name", "key"), "legal_name", "city", "address", ("phones", "emails"), "whatsapp", "map_url", ("is_active", "order")]


@admin.register(OfficeHour)
class OfficeHourAdmin(admin.ModelAdmin):
    list_display = ["day", "time", "order"]
    list_editable = ["time", "order"]


class SubMenuInline(admin.TabularInline):
    model = MenuItem
    fk_name = "parent"
    extra = 0
    fields = ["label", "href", "order", "is_active"]
    verbose_name = "drop-down item"
    verbose_name_plural = "drop-down items"


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ["label", "href", "order", "is_active"]
    list_editable = ["href", "order", "is_active"]
    inlines = [SubMenuInline]
    fields = ["label", "href", "parent", ("order", "is_active")]

    # The list shows main menu items; drop-down items are edited inside their parent.
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.filter(parent__isnull=True) if request.resolver_match and request.resolver_match.url_name.endswith("changelist") else qs


class LegalSectionInline(admin.StackedInline):
    model = LegalSection
    extra = 0
    fields = [("title", "anchor", "order"), "body"]


@admin.register(LegalPage)
class LegalPageAdmin(admin.ModelAdmin):
    list_display = ["__str__", "updated"]
    fields = ["slug", "updated", "intro"]
    inlines = [LegalSectionInline]
