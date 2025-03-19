from rest_framework.response import Response
import os
from rest_framework import status
from rest_framework import viewsets
from .serializers import StudentRecordSerializer
from .models import StudentRecord
from .serializers import StudentRecordSerializer, StudentCSVUploadSerializer
import csv
from rest_framework.parsers import MultiPartParser,JSONParser,FormParser
from django.shortcuts import render
import io
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes,action
from rest_framework.permissions import IsAuthenticated
from .models import StudentRecord, College, Course
from rest_framework.views import APIView
from users.models import CollegeUser
from students.models import StudentRecord
from rest_framework.decorators import action
from io import StringIO

class StudentRecordViewSet(viewsets.ModelViewSet):
    parser_classes = [JSONParser, MultiPartParser, FormParser] # Allows file uploads
    serializer_class = StudentRecordSerializer
    permission_classes = [IsAuthenticated]

    queryset = StudentRecord.objects.all()  # Required for DRF router
    def get_queryset(self):
        user = self.request.user
        college = user.get_company_or_college()
        if hasattr(user, 'college_user'):
            # return StudentRecord.objects.filter(college=user.college_user.college)  # ✅ Filter by college
            return StudentRecord.objects.filter(collegeid=college.collegeid)
        return StudentRecord.objects.none()

    def get_serializer_context(self):
        return {'request': self.request}

    def perform_create(self, serializer):
        """Ensure the logged-in user's college is assigned to the student record."""
        """Override instance creation to automatically set the logged-in user's college."""
        
        user = self.request.user
        college = user.get_company_or_college()
        if hasattr(user, 'college_user'):
            # serializer.save(college=user.college_user.college)  
            serializer.save(college=college)
        else:
            return Response({"error": "User does not have an associated college."}, status=400)
        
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



import logging

logger = logging.getLogger(__name__)


class StudentsByCompanyView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        """Fetch students assigned to a specific course"""
        try:
            course = Course.objects.get(id=course_id)
            logger.info(f"Course found: {course.name}")
            students = StudentRecord.objects.filter(course=course)
            student_data = StudentRecordSerializer(students, many=True).data
            logger.info(f"Found {len(student_data)} students for course {course.name}")
            return Response({"course": course.name, "students": student_data}, status=200)
        except Course.DoesNotExist:
            logger.error(f"Course with id {course_id} not found")
            return Response({"error": "Course not found."}, status=404)


class StudentsByCourseView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        """Fetch students assigned to a specific course"""
        try:
            college_user = CollegeUser.objects.get(user=request.user)
            college = college_user.college
            course = Course.objects.get(id=course_id)
            students = StudentRecord.objects.filter(collegeid=college.collegeid, courseid=course.code)           
            student_data = StudentRecordSerializer(students, many=True).data
            return Response({"course": course.name, "students": student_data}, status=200)
        except Course.DoesNotExist:
            logger.error(f"Course with id {course_id} not found")
            return Response({"error": "Course not found."}, status=404)












class StudentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        college_id = request.query_params.get('college_id')
        if college_id:
            students = StudentRecord.objects.filter(college_id=college_id)
        else:
            students = StudentRecord.objects.all()

        serializer = StudentRecordSerializer(students, many=True)
        return Response(serializer.data)

        
   