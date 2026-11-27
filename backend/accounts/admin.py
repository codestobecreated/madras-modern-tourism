from django.contrib import admin

from .models import Customer


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ["__str__", "email", "phone", "source", "has_password_col", "is_active", "created", "last_login"]
    list_filter = ["source", "is_active", "created"]
    search_fields = ["name", "email", "phone"]
    list_editable = ["is_active"]
    readonly_fields = ["source", "has_password_col", "created", "last_login"]
    fields = [("name", "is_active"), ("email", "phone"), ("source", "has_password_col"), ("created", "last_login")]

    @admin.display(description="Has password", boolean=True)
    def has_password_col(self, obj):
        return obj.has_password

    # Accounts are created from the website.
    def has_add_permission(self, request):
        return False
