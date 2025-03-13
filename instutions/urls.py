from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CollegeViewSet,CollegeProfileView
from  .import  views 

router = DefaultRouter()
router.register(r'colleges', CollegeViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('profile/', CollegeProfileView.as_view(), name='college-profile'),
]