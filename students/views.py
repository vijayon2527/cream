from rest_framework.response import Response
import os
from rest_framework import status
from rest_framework import viewsets
from .models import StudentRecord
from .serializers import StudentRecordSerializer, StudentCSVUploadSerializer
import csv
from rest_framework.parsers import MultiPartParser
from django.contrib import messages
from django.shortcuts import render
from rest_framework.decorators import action
from io import StringIO

class StudentRecordViewSet(viewsets.ModelViewSet):
    parser_classes = [MultiPartParser]  # Allows file uploads
    serializer_class = StudentRecordSerializer
    queryset = StudentRecord.objects.all()  # Required for DRF router
    def get_queryset(self):
        user = self.request.user
        college = user.get_company_or_college()
        if hasattr(user, 'college_user'):
            return StudentRecord.objects.filter(collegeid=college.collegeid)
        return StudentRecord.objects.none()

    def get_serializer_context(self):
        """Pass the request context to the serializer"""
        return {'request': self.request}
    
    def perform_create(self, serializer):
        """Override instance creation to automatically set the logged-in user's college."""
        
        user = self.request.user
        college = user.get_company_or_college()
        if hasattr(user, 'college_user'):  # Ensure the user has a college
            serializer.save(college=college)  # Assign college before saving
        else:
            return Response({"error": "User does not have an associated college."}, status=status.HTTP_400_BAD_REQUEST)
        
    @action(detail=False, methods=['POST'])
    def bulk_upload_students(self, request):
        """Handles bulk student upload via CSV."""
        file = request.data.get("file")
        
        if not file:
            return Response({"error": "No file uploaded"}, status=status.HTTP_400_BAD_REQUEST)

        serializer = StudentCSVUploadSerializer(data=request.data)
        if serializer.is_valid():
            try:
                validated_data = serializer.save()  # Calls `create()` in serializer
                return Response(validated_data, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)