from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet,CompanyProfileView

router = DefaultRouter()
router.register(r'', CompanyViewSet)

urlpatterns = [
    path('companies/profile/', CompanyProfileView.as_view(), name='company-profile'),
    path('', include(router.urls)),

]