from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect  # <--- Add this import
from django.urls import path

from .views import (
    CreateDonationView,
    DonationUpdateView,
    ListDonationsView,
    MapDataAPIView,
    DonorDonationsListView,
    DeleteDonationView,
    donor_dashboard_view,
    map_dashboard_view,
    ngo_dashboard_view,
    ShelterInventoryView,
    ShelterRequestViewSet,
    FulfillShelterRequestView,
    RequestDonationTransferView,
    MarkDonationReceivedView,
)


# 🟢 Helper function to catch the "Ghost" URL
@login_required
def fix_dashboard_redirect(request):
    if request.user.role == "ngo":
        return redirect("ngo-dashboard-ui")
    return redirect("donor-dashboard-ui")


urlpatterns = [
    # API Endpoints
    path("create/", CreateDonationView.as_view(), name="create-donation"),
    path("donor/", DonorDonationsListView.as_view(), name="donor-donations"),
    path("delete/<int:id>/", DeleteDonationView.as_view(), name="delete-donation"),
    path("list/", ListDonationsView.as_view(), name="list-donations"),
    path("update/<int:pk>/", DonationUpdateView.as_view(), name="update-donation"),
    path("map-data/", MapDataAPIView.as_view(), name="map-data"),
    path("shelter/inventory/", ShelterInventoryView.as_view(), name="shelter-inventory"),
    path("shelter/requests/", ShelterRequestViewSet.as_view(), name="shelter-requests"),
    path("shelter/requests/fulfill/<int:id>/", FulfillShelterRequestView.as_view(), name="fulfill-shelter-request"),
    path("shelter/transfer/<int:id>/", RequestDonationTransferView.as_view(), name="shelter-transfer"),
    path("shelter/received/<int:id>/", MarkDonationReceivedView.as_view(), name="shelter-received"),
    # HTML Views
    path("donor-dashboard/", donor_dashboard_view, name="donor-dashboard-ui"),
    path("ngo-dashboard/", ngo_dashboard_view, name="ngo-dashboard-ui"),
    path("map/", map_dashboard_view, name="map-dashboard"),
    # 🟢 SAFETY NET: Catch the "dashboard/" error and fix it automatically
    path("dashboard/", fix_dashboard_redirect),
]
