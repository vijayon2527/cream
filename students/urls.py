from rest_framework import  routers
from django.urls import path, include
from .views import (
    StudentRecordViewSet,
    StudentsByCourseView,
    StudentListView,
    StudentsByCompanyView,
    StudentAssessmentViewSet,
    AssessmentAttemptViewSet,
    SuperAdminAssessmentResultsViewSet,
    TpoAssessmentResultViewSet,
    RecruiterAssessmentResultsViewSet,
    StudentProfileView,
    student_info
    )

router = routers.DefaultRouter()
router.register(r'students', StudentRecordViewSet)
router.register(r'student/assessments', StudentAssessmentViewSet, basename='student-assessments')
router.register(r'assessment-attempts', AssessmentAttemptViewSet, basename='assessment-attempt')
router.register(r'tpo-assessment-results', TpoAssessmentResultViewSet, basename='tpo-assessment-results')



urlpatterns = [
    path('', include(router.urls)),
    path('courses/<int:course_id>/', StudentsByCourseView.as_view(), name='students-by-course'),
    path('company/courses/<int:course_id>/', StudentsByCompanyView.as_view(), name='students-by-course-company'),
    path('students-list/', StudentListView.as_view(), name='students-list'),
    path('college-assessment-results/',  SuperAdminAssessmentResultsViewSet.as_view({'get': 'list'}), name='college-assessment-results'),
    path('college-assessment-results/assessment/<int:assessment_id>/',SuperAdminAssessmentResultsViewSet.as_view({'get': 'assessment_results'}),name='college-assessment-results-detail'),
    path('recruiter-assessment-results/assessment/<int:assessment_id>/',RecruiterAssessmentResultsViewSet.as_view({'get': 'assessment_results'}),name='college-assessment-results-detail'),
    path('recruiter-assessment-results/',  RecruiterAssessmentResultsViewSet.as_view({'get': 'list'}), name='college-assessment-results'),



    path('student-info/', student_info,name='student_info'),
    path('student/profile/', StudentProfileView.as_view(), name='student-profile'),
    

]