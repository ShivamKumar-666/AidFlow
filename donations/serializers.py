import math
from rest_framework import serializers

from users.serializers import UserSerializer

from .models import Donation, AgentRun, ShelterRequest


class DonationSerializer(serializers.ModelSerializer):
    donor_name = serializers.ReadOnlyField(source="donor.username")
    lat = serializers.ReadOnlyField(source="donor.latitude")
    lng = serializers.ReadOnlyField(source="donor.longitude")
    goods_type = serializers.ReadOnlyField(source="donation_type")
    
    distance_km = serializers.SerializerMethodField()
    is_hidden = serializers.SerializerMethodField()

    # NGO Details (using 'recipient')
    recipient_details = UserSerializer(source="recipient", read_only=True)
    requested_by_shelter_details = UserSerializer(source="requested_by_shelter", read_only=True)
    final_shelter_details = UserSerializer(source="final_shelter", read_only=True)

    def get_distance_km(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return None
            
        user = request.user
        if not user.latitude or not user.longitude or not obj.donor.latitude or not obj.donor.longitude:
            return None
            
        # Haversine formula
        R = 6371.0 # Earth radius in km
        lat1 = math.radians(float(user.latitude))
        lon1 = math.radians(float(user.longitude))
        lat2 = math.radians(float(obj.donor.latitude))
        lon2 = math.radians(float(obj.donor.longitude))
        
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        
        a = math.sin(dlat / 2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        distance = R * c
        
        return round(distance, 1)

    def get_is_hidden(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        return obj.hidden_by.filter(id=request.user.id).exists()

    class Meta:
        model = Donation
        fields = [
            "id",
            "donor_name",
            "goods_type",
            "distance_km",
            "is_hidden",
            "food_name",
            "description",
            "quantity_kg",
            "pickup_address",
            "storage_time_hours",
            "time_since_cooking_hours",
            "storage_condition",
            "food_type",
            "container_type",
            "moisture_type",
            "cooking_method",
            "texture",
            "smell",
            "freshness_score",
            "freshness_label",
            "confidence",
            "status",
            "created_at",
            "claimed_at",
            "lat",
            "lng",
            "recipient_details",
            "donation_type",
            "drug_name",
            "drug_type",
            "months_to_expiry",
            "is_damaged",
            "is_refrigerated_properly",
            "quantity_units",
            "viability_label",
            "shap_explanation",
            "requested_by_shelter",
            "requested_by_shelter_details",
            "final_shelter",
            "final_shelter_details",
        ]

        read_only_fields = [
            "id",
            "donor",
            "freshness_score",
            "freshness_label",
            "confidence",
            "viability_label",
            "status",
            "created_at",
            "claimed_at",
            "recipient",
            "shap_explanation",
        ]
        
        extra_kwargs = {
            "food_name": {"required": False, "allow_blank": True},
            "quantity_kg": {"required": False, "default": 0.0},
            "storage_time_hours": {"required": False, "default": 0.0},
            "time_since_cooking_hours": {"required": False, "default": 0.0},
            "pickup_address": {"required": False, "allow_blank": True},
        }

class AgentRunSerializer(serializers.ModelSerializer):
    class Meta:
        model = AgentRun
        fields = "__all__"

class ShelterRequestSerializer(serializers.ModelSerializer):
    shelter_name = serializers.ReadOnlyField(source="shelter.username")
    shelter_lat = serializers.ReadOnlyField(source="shelter.latitude")
    shelter_lng = serializers.ReadOnlyField(source="shelter.longitude")
    fulfilled_by_details = UserSerializer(source="fulfilled_by", read_only=True)
    
    distance_km = serializers.SerializerMethodField()

    def get_distance_km(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return None
            
        user = request.user
        if not user.latitude or not user.longitude or not obj.shelter.latitude or not obj.shelter.longitude:
            return None
            
        import math
        R = 6371.0 # Earth radius in km
        lat1 = math.radians(float(user.latitude))
        lon1 = math.radians(float(user.longitude))
        lat2 = math.radians(float(obj.shelter.latitude))
        lon2 = math.radians(float(obj.shelter.longitude))
        
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        
        a = math.sin(dlat / 2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        distance = R * c
        
        return round(distance, 1)

    class Meta:
        model = ShelterRequest
        fields = "__all__"
        read_only_fields = ["id", "shelter", "status", "created_at", "updated_at"]
