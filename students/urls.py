from rest_framework import  routers
from django.urls import path, include
from .views import StudentRecordViewSet

router = routers.DefaultRouter()
router.register(r'students', StudentRecordViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
