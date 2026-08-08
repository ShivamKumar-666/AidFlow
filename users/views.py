from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.shortcuts import redirect, render
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CustomUser
from .serializers import UserSerializer

# ==========================================
# 1. API VIEWS (For Computer Code/Forms)
# ==========================================


class RegisterUserView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # Disable CSRF for registration

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        password = request.data.get("password")
        if not password:
            return Response({"error": "Password is required"}, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.save()
        user.set_password(password)

        # Save donor type
        donor_type = request.data.get("donor_type", "individual")
        user.donor_type = donor_type
        user.save()

        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class LicenseVerifyView(APIView):
    """
    POST /api/users/verify-license/
    Accepts a medical license image, runs Groq vision scan, updates user.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        image_file = request.FILES.get("license_image")
        if not image_file:
            return Response({"error": "No license image provided."}, status=status.HTTP_400_BAD_REQUEST)

        MAX_SIZE = 10 * 1024 * 1024  # 10 MB
        if image_file.size > MAX_SIZE:
            return Response({"error": "File too large. Max 10MB."}, status=status.HTTP_400_BAD_REQUEST)

        valid_types = ["image/jpeg", "image/png", "image/webp", "image/jpg"]
        if image_file.content_type not in valid_types:
            return Response({"error": "Invalid file type. Upload JPEG or PNG."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            from genai_service.license_verifier import verify_license_image

            image_bytes = image_file.read()
            result = verify_license_image(image_bytes)

            user = request.user

            # Save license image
            user.license_image.save(image_file.name, image_file, save=False)

            # Save AI-extracted fields
            user.license_number = result.get("license_number", "")
            user.license_authority = result.get("issuing_authority", "")
            user.license_expiry = result.get("expiry_date", "")
            user.license_ai_notes = result.get("license_type", "")

            is_valid = result.get("is_valid_license")
            if is_valid is None:
                # GROQ not configured — queue for manual review
                user.verification_status = CustomUser.VerificationStatus.PENDING
                user.can_donate_medicine = False
            elif is_valid:
                confidence = result.get("confidence", 0.0)
                if confidence >= 0.65:
                    user.verification_status = CustomUser.VerificationStatus.APPROVED
                    user.can_donate_medicine = True
                    user.license_verified_at = timezone.now()
                else:
                    # Low confidence — flag for manual review
                    user.verification_status = CustomUser.VerificationStatus.PENDING
                    user.can_donate_medicine = False
            else:
                user.verification_status = CustomUser.VerificationStatus.REJECTED
                user.can_donate_medicine = False

            user.save()

            return Response({
                "success": True,
                "verification_status": user.verification_status,
                "can_donate_medicine": user.can_donate_medicine,
                "license_number": user.license_number,
                "license_authority": user.license_authority,
                "license_expiry": user.license_expiry,
                "confidence": result.get("confidence", 0),
                "flags": result.get("flags", []),
                "message": {
                    "approved": "✅ License verified! You can now donate medicine.",
                    "pending": "🔍 Your license is under review. You'll be notified once approved.",
                    "rejected": f"❌ License could not be verified. {result.get('rejection_reason', '')}",
                }.get(user.verification_status, "Verification complete."),
            })

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class UserProfileUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        user = request.user
        data = request.data

        # Update fields if provided with validation
        if "latitude" in data:
            try:
                lat = float(data["latitude"])
                if -90 <= lat <= 90:
                    user.latitude = lat
            except ValueError:
                pass
        if "longitude" in data:
            try:
                lng = float(data["longitude"])
                if -180 <= lng <= 180:
                    user.longitude = lng
            except ValueError:
                pass
        if "address" in data:
            addr = str(data["address"]).strip()
            if len(addr) <= 1000:
                user.address = addr
        if "phone" in data:
            user.phone = str(data["phone"]).strip()[:20]
        if "capacity_kg" in data:
            try:
                cap = float(data["capacity_kg"])
                if cap >= 0:
                    user.capacity_kg = cap
            except ValueError:
                pass

        user.save()
        return Response({"message": "Profile Updated Successfully!"}, status=status.HTTP_200_OK)


class LoginAPIView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # Disable CSRF for login

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(request, username=username, password=password)
        
        if user:
            login(request, user)
            serializer = UserSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response({"error": "Invalid username or password"}, status=status.HTTP_401_UNAUTHORIZED)


class LogoutAPIView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # Disable CSRF for logout

    def post(self, request):
        logout(request)
        return Response({"message": "Logged out successfully"}, status=status.HTTP_200_OK)


class CurrentUserAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# 2. FRONTEND VIEWS (For Humans/HTML Pages)
# ==========================================


def landing_view(request):
    """Renders the Home/Landing Page"""
    return render(request, "landing.html")


def login_view(request):
    """Handles User Login"""
    if request.method == "POST":
        u = request.POST.get("username")
        p = request.POST.get("password")
        user = authenticate(request, username=u, password=p)
        if user:
            login(request, user)

            # 🟢 REDIRECT TO THE CORRECT DASHBOARD
            if user.role == "ngo":
                return redirect("ngo-dashboard-ui")  # Goes to /api/donations/ngo-dashboard/
            elif user.role == "donor":
                return redirect("donor-dashboard-ui")  # Goes to /api/donations/donor-dashboard/

            return redirect("donor-dashboard-ui")  # Fallback
        else:
            messages.error(request, "Invalid Credentials")

    return render(request, "auth.html")


def register_view(request):
    """Renders the combined Auth page for registration"""
    return render(request, "auth.html")


def logout_view(request):
    """Logs out the user and sends them Home"""
    logout(request)
    return redirect("landing")
