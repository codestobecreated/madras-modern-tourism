from django.contrib import admin
from django.utils.html import format_html, format_html_join

from .models import CATEGORY_PROXIES, Enquiry, Status

STATUS_COLORS = {"new": "#e8484f", "contacted": "#f07c12", "confirmed": "#2a9d5c", "closed": "#7a8699", "spam": "#999"}


class EnquiryAdmin(admin.ModelAdmin):
    """Website enquiries: the customer's data is read-only; our team sets the status and notes."""

    list_display = ["ref", "received", "name", "phone", "email", "subject", "status_badge", "status"]
    list_display_links = ["ref", "received", "name"]
    list_editable = ["status"]
    list_filter = ["status", "category", "created"]
    search_fields = ["name", "email", "phone", "subject", "message"]
    date_hierarchy = "created"
    list_per_page = 50
    actions = ["mark_contacted", "mark_confirmed", "mark_closed", "mark_spam"]
    readonly_fields = ["ref", "category", "received", "name", "email", "phone", "subject", "message", "tour", "rating",
                       "form_fields", "page", "ip_address"]
    fieldsets = [
        ("Follow-up", {"fields": ["status", "staff_notes"]}),
        ("Customer", {"fields": [("ref", "category", "received"), ("name", "phone", "email")]}),
        ("Enquiry", {"fields": ["subject", "tour", "rating", "message", "form_fields"]}),
        ("Technical", {"fields": ["page", "ip_address"], "classes": ["collapse"]}),
    ]

    # Enquiries only come from the website.
    def has_add_permission(self, request):
        return False

    @admin.display(description="Ref", ordering="id")
    def ref(self, obj):
        return obj.reference

    @admin.display(description="Received", ordering="created")
    def received(self, obj):
        return obj.created.strftime("%d %b %Y, %I:%M %p") if obj.created else "-"

    @admin.display(description="State", ordering="status")
    def status_badge(self, obj):
        return format_html(
            '<span style="padding:2px 10px;border-radius:10px;color:#fff;background:{}">{}</span>',
            STATUS_COLORS.get(obj.status, "#999"), obj.get_status_display(),
        )

    @admin.display(description="Everything the customer sent")
    def form_fields(self, obj):
        if not obj.details:
            return "-"
        rows = format_html_join(
            "", '<tr><th style="padding:4px 14px 4px 0;text-align:left">{}</th><td style="padding:4px 0">{}</td></tr>',
            ((k.replace("_", " ").capitalize(), ", ".join(map(str, v)) if isinstance(v, list) else v) for k, v in obj.details.items()),
        )
        return format_html("<table>{}</table>", rows)

    def _mark(self, request, queryset, status):
        n = queryset.update(status=status)
        self.message_user(request, f"{n} enquiry(s) marked {Status(status).label}.")

    @admin.action(description="Mark as Contacted")
    def mark_contacted(self, request, queryset):
        self._mark(request, queryset, Status.CONTACTED)

    @admin.action(description="Mark as Booked / done")
    def mark_confirmed(self, request, queryset):
        self._mark(request, queryset, Status.CONFIRMED)

    @admin.action(description="Mark as Closed")
    def mark_closed(self, request, queryset):
        self._mark(request, queryset, Status.CLOSED)

    @admin.action(description="Mark as Spam")
    def mark_spam(self, request, queryset):
        self._mark(request, queryset, Status.SPAM)


@admin.register(Enquiry)
class AllEnquiriesAdmin(EnquiryAdmin):
    list_display = ["ref", "received", "category", "name", "phone", "email", "subject", "status_badge", "status"]


class CategoryAdmin(EnquiryAdmin):
    """One list per category (the proxy model's CATEGORY)."""

    list_filter = ["status", "created"]

    def get_queryset(self, request):
        return super().get_queryset(request).filter(category=self.model.CATEGORY)


for proxy in CATEGORY_PROXIES:
    admin.site.register(proxy, CategoryAdmin)
