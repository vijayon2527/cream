from rest_framework import  routers
from django.urls import path, include
from .views import StudentRecordViewSet,bulk_upload_students,StudentsByCourseView,StudentListView

router = routers.DefaultRouter()
router.register(r'students', StudentRecordViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path("students/bulk-upload/", bulk_upload_students, name="bulk-upload-students"),
    path('courses/<int:course_id>/', StudentsByCourseView.as_view(), name='students-by-course'),
    path('students-list/',StudentListView.as_view(),name='students-list')
]
