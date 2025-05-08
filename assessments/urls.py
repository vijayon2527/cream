from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import *

router = DefaultRouter()
router.register(r'questions', QuestionViewSet)
router.register(r'options', OptionViewSet)
router.register(r'assessments', AssessmentViewSet,basename="assessment")
router.register(r'categories', CategoryViewSet)



urlpatterns = [
    path('', include(router.urls)),
    path('questions/<int:assessment_id>', QuestionViewSet.as_view({'get': 'list'}), name='assessment-questions'),
    path("college-user-assessments/", CollegeUserAssessmentView.as_view(), name="college-user-assessments"),
    path("questions/by-question-paper/<str:question_paper_id>/", QuestionsByQuestionPaperView.as_view(), name="questions-by-question-paper"),
    path("super-admin-assessment-history/", SuperAdminAssessmentHistoryView.as_view(), name="super-admin-assessment-history"),

    path('notification',NotificationViewSet.as_view,name='notification'),
    path('notifications/tpo/', TpoNotificationListView.as_view()),
    path('notifications/<int:pk>/mark-read/', MarkNotificationAsReadView.as_view()),

    path('dashboard/counts/', DashboardCountsView.as_view(), name='dashboard-counts'),
]