from django.urls import path

from .views import ChatIntakeView, SHAPExplanationView, VisionIntakeView, MedicineVisionIntakeView

urlpatterns = [
    path("vision/", VisionIntakeView.as_view(), name="genai-vision"),
    path("vision/medicine/", MedicineVisionIntakeView.as_view(), name="genai-vision-medicine"),
    path("chat/", ChatIntakeView.as_view(), name="genai-chat"),
    path("explain/", SHAPExplanationView.as_view(), name="genai-explain"),
]
