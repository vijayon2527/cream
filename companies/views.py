from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Company
from .serializers import CompanySerializer
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from users.models import *
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import NotFound
from .models import Company
from .serializers import CompanySerializer
from rest_framework import generics, permissions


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