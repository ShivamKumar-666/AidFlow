from rest_framework import serializers

from .models import CustomUser


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = [
            "id", "username", "email", "role", "phone", "address",
            "capacity_kg", "latitude", "longitude",
            # Donor classification
            "donor_type", "can_donate_medicine",
            # Verification
            "verification_status", "license_number", "license_authority",
            "license_expiry", "license_type", "is_staff",
        ]
        read_only_fields = ["id", "can_donate_medicine", "verification_status",
                            "license_number", "license_authority", "license_expiry"]

    license_type = serializers.SerializerMethodField()

    def get_license_type(self, obj):
        return obj.license_ai_notes[:50] if obj.license_ai_notes else ""
