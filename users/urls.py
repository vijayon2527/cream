from django.urls import path
from rest_framework_simplejwt.views import TokenVerifyView
from  .import  views
from .views import assign_permissions,get_permissions

urlpatterns = [
    path('token/', views.AGPTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', views.AGPTokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('register/', views.UserRegisterView.as_view(), name='user-register'),
    path('verify-email/<str:token>/', views.VerifyEmailView.as_view()),
    path('departments/', views.DepartmentsView.as_view(), name='department-list'),
    path('departments/<int:department_id>/roles/', views.RolesView.as_view(), name='roles'),
    path('create-department/', views.CreateDepartmentView.as_view(), name='create-department'),
    path('create-role/', views.CreateRoleview.as_view(), name='create-department'),
    path('department-list/', views.DepartmentListView.as_view(), name='department_list'),
    path('department-detail/<int:id>/', views.DepartmentDetailView.as_view(), name='department_detail'),
    path('department-update/<int:id>/', views.DepartmentUpdateView.as_view(), name='department_update'),
    path('department-delete/<int:id>/', views.DepartmentDeleteView.as_view(), name='department_delete'),
    path('roles-list/', views.RoleListView.as_view(), name='role_list'),
    path('role-detail/<int:id>/', views.RoleDetailView.as_view(), name='role_detail'),
    path('role-update/<int:role_id>/', views.RoleUpdateView.as_view(), name='role_update'),
    path('role-delete/<int:id>/', views.RoleDeleteView.as_view(), name='role_delete'),

    path('list/', views.UserListView.as_view(), name='user-list'),
    path('update/<int:pk>/', views.UserUpdateView.as_view(), name='user-update'),
    path('detail/<int:pk>/', views.UserDetailView.as_view(), name='user-detail'),
    path('delete/<int:pk>/', views.UserDeleteView.as_view(), name='user-delete'), 
    path('activate-deactivate/<int:pk>/', views.UserActivateDeactivateView.as_view(), name='user-activate-deactivate'),
    path('profile/', views.UserProfileView.as_view(), name='user_profile'),
    path('profile_pic/',views.ProfilePictureView.as_view(),name='user_profilepic'),

    path('permissions-list/', get_permissions, name="permissions-list"),
    path('assign-permissions/<int:role_id>/', assign_permissions, name="assign-permissions"),
]