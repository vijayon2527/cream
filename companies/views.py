# from rest_framework import viewsets, status
# from rest_framework.response import Response
# from .models import Company
# from .serializers import CompanySerializer
# from rest_framework.views import APIView
# from rest_framework.response import Response
# from rest_framework.permissions import IsAuthenticated
# from users.models import CompanyUser
# from .serializers import CompanySerializer


# class CompanyViewSet(viewsets.ModelViewSet):
#     queryset = Company.objects.all()
#     serializer_class = CompanySerializer

#     def update(self, request, *args, **kwargs):
#         """
#         Custom update method to support partial updates
#         and provide detailed error messages.
#         """
#         try:
#             kwargs["partial"] = True  # Allow updating only the changed fields
#             instance = self.get_object()  # Get the specific company instance
#             serializer = self.get_serializer(instance, data=request.data, partial=True)

#             if serializer.is_valid():
#                 serializer.save()
#                 return Response(serializer.data, status=status.HTTP_200_OK)
            
#             # Return validation errors
#             return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#         except Exception as e:
#             return Response(
#                 {"error": str(e)},
#                 status=status.HTTP_500_INTERNAL_SERVER_ERROR,
#             )


# class CompanyProfileView(APIView):
#     permission_classes = [IsAuthenticated]

#     def get(self, request):
#         try:
#             company_user = CompanyUser.objects.get(user=request.user)
#             company_data = CompanySerializer(company_user.company).data
#             return Response(company_data, status=200)
#         except CompanyUser.DoesNotExist:
#             return Response({"error": "User is not associated with any company."}, status=404)



from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Company
from .serializers import CompanySerializer
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from users.models import *

class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer


from rest_framework import generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import NotFound
from .models import Company
from .serializers import CompanySerializer



from rest_framework import generics, permissions

class CompanyProfileView(generics.RetrieveUpdateAPIView):  # Allows GET, PUT, PATCH
    serializer_class = CompanySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user_email = self.request.user.email
        return Company.objects.filter(recruiter_email=user_email)  

    def get_object(self):
        queryset = self.get_queryset()
        company = queryset.first()  

        if company is None:
            raise NotFound({"error": "Company profile not found"})

        return company