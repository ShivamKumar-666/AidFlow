from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.shortcuts import render
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
import re

from ml_service.food.explainer import get_explainer
from ml_service.food.predictor import get_predictor

from .models import Donation, AgentRun, ShelterRequest
from .serializers import DonationSerializer, AgentRunSerializer, ShelterRequestSerializer
from .tasks import process_donation_task

# ML components will be loaded lazily to avoid import-time crashes


# --- HTML VIEWS (Protected) ---
@login_required
def donor_dashboard_view(request):
    return render(request, "donor_dashboard.html")


@login_required
def ngo_dashboard_view(request):
    return render(request, "ngo_dashboard.html")


@login_required
def map_dashboard_view(request):
    return render(request, "map_dashboard.html")


# --- API VIEWS ---


class CreateDonationView(generics.CreateAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        data = self.request.data

        donation_type = data.get("donation_type", data.get("goods_type", "food"))

        if donation_type == "medicine":
            donation = serializer.save(
                donor=self.request.user,
                donation_type="medicine",
                drug_name=data.get("drug_name", ""),
                drug_type=data.get("drug_type", ""),
                months_to_expiry=float(data.get("months_to_expiry", 0) or 0),
                quantity_units=int(data.get("quantity_units", 0) or 0),
                is_damaged=bool(data.get("is_damaged", False)),
                is_refrigerated_properly=bool(data.get("is_refrigerated_properly", True)),
                freshness_score=None,
                freshness_label="Analyzing...",
                confidence=None,
            )
            
            # Fire the unified Celery task
            process_donation_task.delay(donation.id)
            
        else:
            donation = serializer.save(
                donor=self.request.user,
                donation_type="food",
                food_type=data.get("food_type", ""),
                quantity_kg=float(data.get("quantity_kg", 0) or 0),
                storage_time_hours=float(data.get("storage_time_hours", 0) or 0),
                time_since_cooking_hours=float(data.get("time_since_cooking_hours", 0) or 0),
                storage_condition=data.get("storage_condition", ""),
                container_type=data.get("container_type", ""),
                moisture_type=data.get("moisture_type", ""),
                cooking_method=data.get("cooking_method", ""),
                texture=data.get("texture", ""),
                smell=data.get("smell", ""),
                freshness_score=None,
                freshness_label="Analyzing...",
            )
            
            # Fire the unified Celery task
            process_donation_task.delay(donation.id)


    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        if response.status_code == 201:
            response.data["freshness_score"] = response.data.get("freshness_score")
            response.data["freshness_label"] = response.data.get("freshness_label")
            response.data["confidence"] = response.data.get("confidence")
        return response


class DonorDonationsListView(generics.ListAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Donation.objects.filter(donor=self.request.user)

class DeleteDonationView(generics.DestroyAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'

    def get_queryset(self):
        # Users can only delete their own donations
        return Donation.objects.filter(donor=self.request.user)


class ListDonationsView(generics.ListAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        
        status_filter = self.request.query_params.get("status")

        if user.role == "donor":
            return Donation.objects.filter(donor=user).order_by("-created_at")

        elif user.role in ["ngo", "shelter"]:
            if status_filter == "hidden":
                return Donation.objects.filter(hidden_by=user).order_by("-created_at")
            else:
                return Donation.objects.filter(
                    Q(status__in=["pending", "Pending", "Matched", "matched"]) | Q(recipient=user)
                ).exclude(hidden_by=user).order_by("-created_at")

        return Donation.objects.none()


class DonationUpdateView(generics.UpdateAPIView):
    """Handles claiming donations."""

    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Donation.objects.filter(status__in=["pending", "Pending", "Matched", "matched", "claimed"])

    def perform_update(self, serializer):
        if self.request.user.role not in ["ngo", "shelter"]:
            raise permissions.PermissionDenied("Only NGOs and Shelters can claim donations.")

        status_action = self.request.data.get("status")

        # Custom actions for hiding/unhiding
        if status_action == "rejected":
            instance = serializer.instance
            instance.hidden_by.add(self.request.user)
            return
        elif status_action == "unreject":
            instance = serializer.instance
            instance.hidden_by.remove(self.request.user)
            return

        instance = serializer.save()

        if status_action == "claimed":
            instance.status = "claimed"
            instance.recipient = self.request.user
            instance.claimed_at = timezone.now()
            instance.save()

class LatestAgentRunView(generics.RetrieveAPIView):
    serializer_class = AgentRunSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return AgentRun.objects.order_by('-created_at').first()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance is None:
            return Response({'detail': 'No agent runs yet.'}, status=404)
        return Response(self.get_serializer(instance).data)


class MapDataAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from users.models import CustomUser
        
        ngos = CustomUser.objects.filter(role="ngo", latitude__isnull=False, longitude__isnull=False)
        active_donations = Donation.objects.filter(status__in=["pending", "claimed"])
        
        matched_ngo_ids = set()
        donations_data = []
        
        for d in active_donations:
            lat, lng = None, None
            # Extract coordinates if format is "Lat: 19.xx, Lng: 72.xx"
            match = re.search(r"Lat:\s*([\d.-]+),\s*Lng:\s*([\d.-]+)", d.pickup_address)
            if match:
                lat = float(match.group(1))
                lng = float(match.group(2))
                
            matched_id = d.recipient_id if d.status == "claimed" else None
            if matched_id:
                matched_ngo_ids.add(matched_id)
                
            if lat is not None and lng is not None:
                donations_data.append({
                    "id": d.id,
                    "food_name": d.food_name,
                    "status": d.status,
                    "lat": lat,
                    "lng": lng,
                    "matched_ngo_id": matched_id
                })
                
        ngos_data = []
        for ngo in ngos:
            ngos_data.append({
                "id": ngo.id,
                "name": ngo.username,
                "lat": ngo.latitude,
                "lng": ngo.longitude,
                "isMatched": ngo.id in matched_ngo_ids
            })
            
        return Response({
            "donations": donations_data,
            "ngos": ngos_data
        })

class ShelterInventoryView(generics.ListAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role != "shelter":
            return Donation.objects.none()
            
        # Get all donations claimed by NGOs
        # We can sort them by distance in the frontend or DB, 
        # but since we already have distance_km in the serializer, we return them all
        # and sort in frontend or custom sort here. 
        # For simplicity, return all CLAIMED (exclude delivered as they are no longer in inventory)
        return Donation.objects.filter(
            status__in=["claimed", "Matched", "matched", "picked_up"]
        ).exclude(recipient__isnull=True).order_by("-updated_at")

class ShelterRequestViewSet(generics.ListCreateAPIView):
    serializer_class = ShelterRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "ngo":
            import math
            from django.utils import timezone
            
            from django.db.models import Q
            open_requests = ShelterRequest.objects.filter(Q(status="open") | Q(status="fulfilled", fulfilled_by=user))
            valid_ids = []
            now = timezone.now()
            
            for req in open_requests:
                hours_old = (now - req.created_at).total_seconds() / 3600.0
                
                if hours_old < 1:
                    max_radius = 10.0
                elif hours_old < 3:
                    max_radius = 25.0
                else:
                    max_radius = 100.0
                    
                if not user.latitude or not user.longitude or not req.shelter.latitude or not req.shelter.longitude:
                    valid_ids.append(req.id)
                    continue
                    
                R = 6371.0
                lat1 = math.radians(float(user.latitude))
                lon1 = math.radians(float(user.longitude))
                lat2 = math.radians(float(req.shelter.latitude))
                lon2 = math.radians(float(req.shelter.longitude))
                
                dlon = lon2 - lon1
                dlat = lat2 - lat1
                
                a = math.sin(dlat / 2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2)**2
                c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
                distance = R * c
                
                if distance <= max_radius:
                    valid_ids.append(req.id)
                    
            return ShelterRequest.objects.filter(id__in=valid_ids).order_by("-created_at")
        elif user.role == "shelter":
            # Include both open and fulfilled for the Shelter's view
            return ShelterRequest.objects.filter(shelter=user).order_by("-created_at")
        return ShelterRequest.objects.none()

    def perform_create(self, serializer):
        serializer.save(shelter=self.request.user)

class FulfillShelterRequestView(generics.UpdateAPIView):
    queryset = ShelterRequest.objects.filter(status="open")
    serializer_class = ShelterRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'

    def update(self, request, *args, **kwargs):
        if request.user.role != "ngo":
            return Response({"error": "Only NGOs can fulfill requests"}, status=403)
            
        shelter_req = self.get_object()
        shelter_req.status = "fulfilled"
        shelter_req.fulfilled_by = request.user
        shelter_req.save()
        return Response(self.get_serializer(shelter_req).data)

class RequestDonationTransferView(generics.UpdateAPIView):
    queryset = Donation.objects.all()
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'

    def update(self, request, *args, **kwargs):
        donation = self.get_object()
        if request.user.role != "shelter":
            return Response({"error": "Only shelters can request transfer"}, status=403)
            
        donation.requested_by_shelter = request.user
        donation.save()
        return Response(self.get_serializer(donation).data)

class MarkDonationReceivedView(generics.UpdateAPIView):
    queryset = Donation.objects.all()
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'

    def update(self, request, *args, **kwargs):
        donation = self.get_object()
        # If it's a shelter marking it received, or if it's the NGO marking it delivered to the shelter
        if request.user.role in ["shelter", "ngo"]:
            donation.status = "delivered"
            if request.user.role == "shelter":
                donation.final_shelter = request.user
            donation.save()
            return Response(self.get_serializer(donation).data)
        return Response({"error": "Unauthorized"}, status=403)

