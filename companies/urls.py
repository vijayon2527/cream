from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet,CompanyProfileView,InternshipViewSet,ApplicantViewSet,ApplicationViewSet

router = DefaultRouter()
router.register(r'', CompanyViewSet)
router.register(r'companies/internships', InternshipViewSet)
router.register(r'companies/applicants', ApplicantViewSet)
router.register(r'companies/applications', ApplicationViewSet)



urlpatterns = [
    path('companies/profile/', CompanyProfileView.as_view(), name='company-profile'),
    path('', include(router.urls)),

]