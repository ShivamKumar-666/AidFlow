from django.contrib import admin
from django.urls import include, path

from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/users/", include("users.urls")),
    path("api/ml/", include("ml_service.urls")),
    path("api/donations/", include("donations.urls")),
    path("api/genai/", include("genai_service.urls")),
    path("api/rag/", include("rag_service.urls")),
    path("api/agents/", include("agents.urls")),
    path("", include("users.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

