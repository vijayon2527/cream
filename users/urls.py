from django.urls import path
from rest_framework_simplejwt.views import TokenVerifyView
from  .import  views 
from .views import get_logged_in_user
from .views import get_csrf_token


urlpatterns = [
    path('csrf-cookie/', get_csrf_token),
    path('token/', views.AGPTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', views.AGPTokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('register/', views.UserRegisterView.as_view(), name='user-register'),
    path('verify-email/<str:token>/', views.VerifyEmailView.as_view()),

    path('list/', views.UserListView.as_view(), name='user-list'),
    path('change-password/', views.PasswordChangeView.as_view(), name='change-password'),
    path('update/<int:pk>/', views.UserUpdateView.as_view(), name='user-update'),
    path('detail/<int:pk>/', views.UserDetailView.as_view(), name='user-detail'),
    path('delete/<int:pk>/', views.UserDeleteView.as_view(), name='user-delete'), 
    path('activate-deactivate/<int:pk>/', views.UserActivateDeactivateView.as_view(), name='user-activate-deactivate'),
    path('profile/', views.UserProfileView.as_view(), name='user_profile'),
    path('profile_pic/',views.ProfilePictureView.as_view(),name='user_profilepic'),
    path('role-list/<str:user_type>/', views.RoleListView.as_view(), name='role-list'),


    path('me/', get_logged_in_user, name='user-me'),
]