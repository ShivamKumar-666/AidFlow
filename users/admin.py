from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.urls import path
from django.template.response import TemplateResponse

from .models import CustomUser, SystemMap


class CustomUserAdmin(UserAdmin):
    model = CustomUser
    # Display these fields in the admin list view
    list_display = ["username", "email", "role", "phone", "is_staff"]

    # Add our custom fields to the "Edit User" page
    fieldsets = UserAdmin.fieldsets + (
        ("Extra Profile Info", {
            "fields": (
                "role", "phone", "address", "capacity_kg")}), ("Location Data", {
                    "fields": (
                        "latitude", "longitude")}), ("Donor Classification", {
                            "fields": (
                                "donor_type", "can_donate_medicine")}), ("License Verification", {
                                    "fields": (
                                        "verification_status", "license_image", "license_number", "license_authority", "license_expiry", "license_verified_at", "license_ai_notes")}), )


@admin.register(SystemMap)
class SystemMapAdmin(admin.ModelAdmin):
    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('', self.admin_site.admin_view(self.map_view), name='users_systemmap_changelist'),
        ]
        return custom_urls + urls

    def map_view(self, request):
        import json
        from django.urls import reverse
        users_qs = CustomUser.objects.exclude(latitude__isnull=True).exclude(longitude__isnull=True)
        users_data = []
        for u in users_qs:
            users_data.append({
                "lat": float(u.latitude),
                "lng": float(u.longitude),
                "role": u.role,
                "username": u.username,
                "url": reverse('admin:users_customuser_change', args=[u.id])
            })

        context = {
            "users_json": json.dumps(users_data),
            "opts": self.model._meta
        }
        return TemplateResponse(request, "admin/system_map.html", context)


admin.site.register(CustomUser, CustomUserAdmin)
