from rest_framework import status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view
from rest_framework_simplejwt.tokens import AccessToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.contrib.contenttypes.models import ContentType
from django.contrib.auth.models import Permission, Group
from django.contrib.sessions.models import Session
from django.contrib.admin.models import LogEntry
from django.shortcuts import get_object_or_404

from .models import Department, Role, User
from .serializers import (
    AGPTokenObtainPairSerializer,
    AGPTokenRefreshSerializer,
    CreateDepartmentSerializer,
    CreateRoleSerializer,
    DepartmentListSerializer,
    DepartmentSerializer,
    DepartmentUpdateSerializer,
    RoleListSerializer,
    RoleSerializer,
    UserDeleteSerializer,
    UserRegisterSerializer,
    UserSerializer,
    UserUpdateSerializer,
    UserSerializer,
    ProfileSerializer,
    ProfilePictureSerializer,
)


class AGPTokenObtainPairView(TokenObtainPairView):
    serializer_class = AGPTokenObtainPairSerializer


class AGPTokenRefreshView(TokenRefreshView):
    serializer_class = AGPTokenRefreshSerializer


class UserRegisterView(APIView):
    def post(self, request, *args, **kwargs):
        serializer = UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User registered successfully."}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    
class VerifyEmailView(APIView):
    def get(self, request, token):
        try:
            payload = AccessToken(token)
            user_id = payload["user_id"]
            user = User.objects.get(id=user_id)
            if user.email_verified:
                return Response({"message": "Email already verified."})

            user.email_verified = True
            user.save()

            return Response({"message": "Email verified successfully."})
        except Exception as e:
            raise AuthenticationFailed("Invalid or expired token.")
        

class DepartmentsView(APIView):
    def get(self, request):
        departments = Department.objects.all().order_by("-id")
        serializer = DepartmentSerializer(departments, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RolesView(APIView):
    def get(self, request):
        roles = Role.objects.select_related('department').prefetch_related('permissions').all()  # Optimized query
        serializer = RoleSerializer(roles, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        breakpoint()
        serializer = RoleSerializer(data=request.data)
        if serializer.is_valid():
            role = serializer.save()  # Save role and assign permissions
            return Response(RoleSerializer(role).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CreateDepartmentView(APIView):
    def post(self, request):
        serializer = CreateDepartmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data) 
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CreateRoleview(APIView):
    def post(self, request):
        serializer = CreateRoleSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
    

class DepartmentListView(APIView):
    def get(self, request):
        departments = Department.objects.all().order_by("-id")
        serializer = DepartmentListSerializer(departments, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DepartmentDetailView(APIView):
    def get(self, request, id):
        department = get_object_or_404(Department, pk=id)
        serializer = DepartmentListSerializer(department)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DepartmentUpdateView(APIView):
    def put(self, request, id):
        department = get_object_or_404(Department, pk=id)
        serializer = DepartmentUpdateSerializer(department, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, id):
        department = get_object_or_404(Department, pk=id)
        serializer = DepartmentListSerializer(department)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class DepartmentDeleteView(APIView):
    def delete(self, request, id):
        department = get_object_or_404(Department, pk=id)
        department.delete()
        return Response({"message": "Department deleted successfully!"}, status=status.HTTP_204_NO_CONTENT)


class RoleListView(APIView):
    def get(self, request):
        roles = Role.objects.all()
        serializer = RoleListSerializer(roles, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RoleDetailView(APIView):
    def get(self, request, id):
        role = get_object_or_404(Role, pk=id)
        serializer = RoleListSerializer(role)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RoleUpdateView(APIView):
    def get(self, request, role_id):
        try:
            role = Role.objects.get(pk=role_id)
        except Role.DoesNotExist:
            return Response({"error": "Role not found"}, status=status.HTTP_404_NOT_FOUND)
        
        role_data = RoleListSerializer(role).data
        departments = Department.objects.all()
        departments_data = DepartmentListSerializer(departments, many=True).data

        # Fetch role permissions
        permissions = role.permissions.all()
        permissions_data = [{"id": perm.id, "name": perm.name} for perm in permissions]

        return Response({
            "role": role_data,
            "departments": departments_data,
            "permissions": permissions_data
        })

    def patch(self, request, role_id):
        try:
            role = Role.objects.get(pk=role_id)
        except Role.DoesNotExist:
            return Response({"error": "Role not found"}, status=status.HTTP_404_NOT_FOUND)

        role.name = request.data.get('name', role.name)
        role.description = request.data.get('description', role.description)

        department_id = request.data.get('department_id')
        if department_id:
            try:
                department = Department.objects.get(pk=department_id)
                role.department = department
            except Department.DoesNotExist:
                return Response({"error": "Department not found"}, status=status.HTTP_404_NOT_FOUND)

        # Update permissions
        permission_ids = request.data.get('permissions', [])
        if permission_ids:
            try:
                permissions = Permission.objects.filter(id__in=permission_ids)
                role.permissions.set(permissions)  # Update Many-to-Many field
            except Permission.DoesNotExist:
                return Response({"error": "Some permissions not found"}, status=status.HTTP_400_BAD_REQUEST)

        role.save()
        return Response({"message": "Role updated successfully"})


class RoleDeleteView(APIView):
    def delete(self, request, id):
        role = get_object_or_404(Role, pk=id)
        role.delete()
        return Response({"message": "Role deleted successfully!"}, status=status.HTTP_204_NO_CONTENT)
    

class UserListView(APIView):
    def get(self, request):
        users = User.objects.all()
        if not users:
            return Response({"message": "No users found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class UserUpdateView(APIView):
    def put(self, request, pk, *args, **kwargs):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"message": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserUpdateSerializer(user, data=request.data, partial=False)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "User updated successfully.",
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "department": user.department.name,
                    "role": user.role.name
                }
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk, *args, **kwargs):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"message": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "User updated successfully.",
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "department": user.department.name,
                    "role": user.role.name
                }
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserDetailView(APIView):
    def get(self, request, pk, *args, **kwargs):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"message": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserSerializer(user)
        
        return Response(serializer.data, status=status.HTTP_200_OK)


class UserDeleteView(APIView):
    def delete(self, request, pk, *args, **kwargs):
        serializer = UserDeleteSerializer(data={"user_id": pk})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.get(pk=pk)
        user.delete()

        return Response({"message": "User deleted successfully."}, status=status.HTTP_204_NO_CONTENT)


class UserActivateDeactivateView(APIView):
    def patch(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"message": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        is_active = request.data.get("is_active")
        if not isinstance(is_active, bool):
            return Response({"message": "'is_active' must be true or false."}, status=status.HTTP_400_BAD_REQUEST)

        user.is_active = is_active
        user.save()

        return Response({"message": f"User {'activated' if is_active else 'deactivated'}."}, status=status.HTTP_200_OK)


class UserProfileView(APIView):
    def get(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        serializer = ProfileSerializer(request.user)  
        return Response({
            "user": serializer.data
        }, status=status.HTTP_200_OK)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
           return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        user = request.user
        serializer = ProfileSerializer(user, data=request.data, partial=True, context={'request': request})  

        if serializer.is_valid():
           user = serializer.save()  
           return Response({
               "message": "User profile updated successfully.",
               "user": serializer.data
            }, status=status.HTTP_200_OK)
    
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfilePictureView(APIView):
    
    def get(self, request, *args, **kwargs):
        
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        user = request.user
        profile_pic_url = user.profile_pic.url if user.profile_pic else None

        return Response({
            "profile_pic": profile_pic_url
        }, status=status.HTTP_200_OK)

    def put(self, request, *args, **kwargs):
        
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        user = request.user
        
        serializer = ProfilePictureSerializer(user, data=request.data, partial=True)

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                "message": "Profile picture updated successfully.",
                "profile_pic": serializer.data['profile_pic']
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

@api_view(['GET'])
def get_permissions(request):
    excluded_models = [LogEntry, Group, ContentType, Session, Permission]
    excluded_content_types = ContentType.objects.filter(model__in=[model._meta.model_name for model in excluded_models])
    permissions = Permission.objects.exclude(content_type__in=excluded_content_types)
    data = [{"id": perm.id, "name": perm.name, "codename": perm.codename} for perm in permissions]
    return Response(data)


@api_view(['POST'])
def assign_permissions(request, role_id):
    role = get_object_or_404(Role, id=role_id)
    permissions = request.data.get("permissions", [])

    if not permissions:
        return Response({"error": "No permissions provided"}, status=400)

    try:
        # Fetch permissions based on provided IDs
        permission_objs = Permission.objects.filter(id__in=permissions)

        if not permission_objs.exists():
            return Response({"error": "Invalid permissions provided"}, status=400)

        # Assign permissions to role
        role.permissions.set(permission_objs)
        role.save()

        return Response({"message": "Permissions assigned successfully"}, status=200)
    except Exception as e:
        return Response({"error": str(e)}, status=400)
