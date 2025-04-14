from rest_framework.response import Response
import os
from rest_framework import status
from rest_framework import viewsets
from .serializers import StudentRecordSerializer
from .models import StudentRecord
from .serializers import StudentRecordSerializer, StudentCSVUploadSerializer,StudentAssessmentSerializer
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
from assessments.models import Assessment
import logging
logger = logging.getLogger(__name__)
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from assessments.models import AssessmentAttempt
from .serializers import AssessmentAttemptSerializer
from django.utils import timezone
from datetime import datetime,timedelta
from rest_framework import viewsets, serializers
from users.models import User


class StudentRecordViewSet(viewsets.ModelViewSet):
    parser_classes = [JSONParser, MultiPartParser, FormParser]  # Allows file uploads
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


class StudentsByCompanyView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        """Fetch students assigned to a specific course"""
        try:
            course = Course.objects.get(id=course_id)
            logger.info(f"Course found: {course.name}")
            students = StudentRecord.objects.filter(courseid=course.code)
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

        
class StudentAssessmentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = StudentAssessmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        student = getattr(user, 'student', None)

        if student and student.college:
            completed_ids = AssessmentAttempt.objects.filter(student=user).values_list('assessment_id', flat=True)
            return Assessment.objects.filter(
                assigned_to=student.college,
                confirmed_by=student.college
            ).exclude(id__in=completed_ids)
        return Assessment.objects.none()

# Student: Submit assessment attempts and answers
class AssessmentAttemptViewSet(viewsets.ModelViewSet):
    serializer_class = AssessmentAttemptSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return AssessmentAttempt.objects.filter(student=self.request.user)

    def perform_create(self, serializer):
        assessment = serializer.validated_data['assessment']

        assigned_datetime = datetime.combine(assessment.assigned_date, assessment.assigned_time)

        assigned_datetime = timezone.make_aware(assigned_datetime)

        allowed_end_time = assigned_datetime + timedelta(minutes=assessment.duration.total_seconds() / 60)

        current_time = timezone.now()

        if current_time > allowed_end_time:
            raise serializers.ValidationError("Time limit for this assessment has expired.")

        serializer.save(started_at=current_time)

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request  
        return context


class SuperAdminAssessmentResultsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        if not request.user.is_superuser:
            return Response({"detail": "You are not authorized to access this."}, status=403)

        results_data = []

        assessments = Assessment.objects.all()

        for assessment in assessments:
            attempts = AssessmentAttempt.objects.filter(assessment=assessment)

            result_list = []
            for attempt in attempts:
                student = attempt.student
                user = getattr(student, 'user', student)  # in case `student` is linked to a `User`

                result_list.append({
                    'student_email': user.email,
                    'student_name': getattr(user, 'name', user.get_full_name()),
                    'register_number': getattr(user, 'register_number', 'N/A'),
                    'score': attempt.score,
                    'percentage': round((attempt.score / assessment.calculate_max_score()) * 100, 2) if assessment.calculate_max_score() > 0 else 0
                })

            results_data.append({
                'assessment_id': assessment.id,
                'assessment_title': assessment.title,
                'subject': assessment.subject,
                'assigned_colleges': [college.college for college in assessment.assigned_to.all()],
                'assigned_courses': [course.name for course in assessment.courses.all()],
                'company': assessment.company.company if assessment.company else None,
                'results': result_list
            })

        return Response(results_data)
    



class TpoAssessmentResultViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        try:
            # Get the logged-in user's associated college
            college_user = CollegeUser.objects.get(user=request.user)
            college = college_user.college
        except CollegeUser.DoesNotExist:
            return Response({"error": "User is not associated with any college."}, status=404)

        results_data = []

        # Filter assessments assigned to this college
        assessments = Assessment.objects.filter(assigned_to=college)

        for assessment in assessments:
            attempts = AssessmentAttempt.objects.filter(assessment=assessment)

            result_list = []
            for attempt in attempts:
                student = attempt.student
                user = getattr(student, 'user', student)

                result_list.append({
                    'student_email': user.email,
                    'student_name': getattr(user, 'name', user.get_full_name()),
                    'register_number': getattr(user, 'register_number', 'N/A'),
                    'score': attempt.score,
                    'percentage': round((attempt.score / assessment.calculate_max_score()) * 100, 2)
                    if assessment.calculate_max_score() > 0 else 0
                })

            results_data.append({
                'assessment_id': assessment.id,
                'assessment_title': assessment.title,
                'subject': assessment.subject,
                'assigned_colleges': [college.college for college in assessment.assigned_to.all()],
                'assigned_courses': [course.name for course in assessment.courses.all()],
                'company': assessment.company.company if assessment.company else None,
                'results': result_list
            })

        return Response(results_data)
