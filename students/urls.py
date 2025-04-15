from rest_framework import  routers
from django.urls import path, include
from .views import (StudentRecordViewSet,
                    StudentsByCourseView,
                    StudentListView,
                    StudentsByCompanyView,
                    StudentAssessmentViewSet,
                    AssessmentAttemptViewSet
                    )


router = routers.DefaultRouter()
router.register(r'students', StudentRecordViewSet)
router.register(r'student/assessments', StudentAssessmentViewSet, basename='student-assessments')
router.register(r'assessment-attempts', AssessmentAttemptViewSet, basename='assessment-attempt')
urlpatterns = [
    path('', include(router.urls)),
    path('courses/<int:course_id>/', StudentsByCourseView.as_view(), name='students-by-course'),
    path('company/courses/<int:course_id>/', StudentsByCompanyView.as_view(), name='students-by-course-company'),
    path('students-list/',StudentListView.as_view(),name='students-list')
]
