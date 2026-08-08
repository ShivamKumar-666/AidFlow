from django.urls import path

from .views import (
    CurrentUserAPIView,
    LicenseVerifyView,
    LoginAPIView,
    LogoutAPIView,
    RegisterUserView,
    UserProfileUpdateView,
)

urlpatterns = [
    # JSON API ENDPOINTS
    path("login/", LoginAPIView.as_view(), name="login-api"),
    path("register/", RegisterUserView.as_view(), name="register-api"),
    path("logout/", LogoutAPIView.as_view(), name="logout-api"),
    path("me/", CurrentUserAPIView.as_view(), name="me-api"),
    path("profile/update/", UserProfileUpdateView.as_view(), name="profile-update"),
    path("verify-license/", LicenseVerifyView.as_view(), name="verify-license"),
]
