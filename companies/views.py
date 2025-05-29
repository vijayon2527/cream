from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Company,Internships,Applicant,Application
from .serializers import CompanySerializer,InternshipSerializer,ApplicantSerializer,ApplicationSerializer
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from users.models import *
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import NotFound
from .serializers import CompanySerializer
from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated, AllowAny,IsAuthenticatedOrReadOnly
from rest_framework.viewsets import ModelViewSet
from .models import Internships
from .serializers import InternshipSerializer


class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer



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
   
    
class InternshipViewSet(ModelViewSet):
    queryset = Internships.objects.all()
    serializer_class = InternshipSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Internships.objects.all()
        user = self.request.user

        if user.is_authenticated:
            if CompanyUser.objects.filter(user=user).exists():
                company_user = CompanyUser.objects.get(user=user)
                queryset = queryset.filter(company=company_user.company)

        job_title = self.request.query_params.get('job_title')
        skills = self.request.query_params.get('skills')
        job_location = self.request.query_params.get('job_location')

        if job_title:
            queryset = queryset.filter(job_title__icontains=job_title)
        if skills:
            queryset = queryset.filter(skills__icontains=skills)
        if job_location:
            queryset = queryset.filter(job_location__icontains=job_location)

        return queryset
    

class ApplicantViewSet(viewsets.ModelViewSet):
    queryset = Applicant.objects.all()
    serializer_class = ApplicantSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user

        if not user.is_authenticated:
            return qs.none()

        # Show all applicants if the user is a Platform user with SUPER_ADMIN role
        if user.user_type == User.UserType.PLATFORM:
            try:
                platform_user = user.platform_user
                if platform_user.role == PlatformUser.Role.SUPER_ADMIN:
                    return qs  # Show all applicants
            except PlatformUser.DoesNotExist:
                return qs.none()

        # Show company-specific applicants if the user is a Company user
        if user.user_type == User.UserType.COMPANY:
            try:
                company_user = user.company_user
                return qs.filter(internship__company=company_user.company)
            except CompanyUser.DoesNotExist:
                return qs.none()

        # Default: no applicants
        return qs.none()
    

    
class ApplicationViewSet(viewsets.ModelViewSet):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer



