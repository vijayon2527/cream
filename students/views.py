from rest_framework.response import Response
import os
from rest_framework import status
from rest_framework import viewsets
from .models import StudentRecord
from .serializers import *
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
from datetime import datetime,timedelta
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated,AllowAny
from assessments.models import AssessmentAttempt
from .serializers import AssessmentAttemptSerializer
from django.utils import timezone
from datetime import datetime,timedelta
from rest_framework import viewsets, serializers
from users.models import User


class StudentRecordViewSet(viewsets.ModelViewSet):
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    serializer_class = StudentRecordSerializer
    permission_classes = [AllowAny]  
    
    queryset = StudentRecord.objects.all()

    def get_queryset(self):
        """Get the student records for the logged-in user's college"""
        user = self.request.user
        college = user.get_company_or_college()

        if hasattr(user, 'college_user'):
            return StudentRecord.objects.filter(college=college)
        return StudentRecord.objects.none()  

    def get_serializer_context(self):
        return {'request': self.request}

    def perform_create(self, serializer):
        """Override to link student record to the logged-in user's college"""
        user = self.request.user
        college = user.get_company_or_college()

        if hasattr(user, 'college_user'):
            serializer.save(college=college)
        else:
            return Response({"error": "User does not have an associated college."}, status=400)

    @action(detail=False, methods=['POST'])
    def bulk_upload_students(self, request):
        """Handle bulk upload of student records via CSV"""
        file = request.data.get("file")
        
        if not file:
            return Response({"error": "No file uploaded"}, status=status.HTTP_400_BAD_REQUEST)

        serializer = StudentCSVUploadSerializer(data=request.data, context={'request': request})

        if serializer.is_valid():
            try:
                validated_data = serializer.save()  
                return Response(validated_data, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class StudentsByCompanyView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        """Fetch students assigned to a specific course under a specific college"""
        try:
            course = Course.objects.get(id=course_id)
            college_id = request.query_params.get("college_id")

            if not college_id:
                return Response({"error": "College ID is required."}, status=400)

            students = StudentRecord.objects.filter(courseid=course.code, college__id=college_id)
            student_data = StudentRecordSerializer(students, many=True).data
            return Response({"course": course.name, "students": student_data}, status=200)
        except Course.DoesNotExist:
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

        if student and student.college and student.course:
            completed_ids = AssessmentAttempt.objects.filter(student=user).values_list('assessment_id', flat=True)
            return Assessment.objects.filter(
                assigned_to=student.college,
                confirmed_by=student.college,
                courses=student.course  
            ).exclude(id__in=completed_ids)

        return Assessment.objects.none()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        now = timezone.now()

        if not instance.assigned_date or not instance.assigned_time:
            return Response({"detail": "Assessment not yet scheduled."}, status=status.HTTP_403_FORBIDDEN)

        # Combine assigned date and time
        scheduled_datetime = datetime.combine(instance.assigned_date, instance.assigned_time)
        scheduled_datetime = timezone.make_aware(scheduled_datetime)

        # Student can access only within 30 minutes window
        access_start = scheduled_datetime
        access_end = scheduled_datetime + timedelta(minutes=30)

        if not (access_start <= now <= access_end):
            return Response({"detail": "Assessment access window closed or not yet started."}, status=status.HTTP_403_FORBIDDEN)

        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class AssessmentAttemptViewSet(viewsets.ModelViewSet):
    serializer_class = AssessmentAttemptSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return AssessmentAttempt.objects.filter(student=self.request.user)

    def perform_create(self, serializer):
        assessment = serializer.validated_data['assessment']
        current_user = self.request.user
        student = getattr(current_user, 'student', None)
       
        if not student:
            raise serializers.ValidationError("Student record not found.")
        if student.college not in assessment.assigned_to.all() :
           raise serializers.ValidationError("Assessment is not assigned to your college.")

        if student.course not in assessment.courses.all():
            raise serializers.ValidationError("Assessment is not assigned to your course.")

        assigned_datetime = datetime.combine(assessment.assigned_date, assessment.assigned_time)
        assigned_datetime = timezone.make_aware(assigned_datetime)

        one_hour_after = assigned_datetime + timedelta(hours=1)
        current_time = timezone.now()

        if current_time < assigned_datetime or current_time > one_hour_after:
            raise serializers.ValidationError("You can only attempt this assessment within 1 hour of the assigned time.")

        serializer.save(student=current_user, started_at=current_time)


class SuperAdminAssessmentResultsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        if not request.user.is_superuser:
            return Response({"detail": "Unauthorized"}, status=403)

        assessments = Assessment.objects.all()
        response = []

        for assessment in assessments:
            # Assuming company is a ForeignKey
            company_name = assessment.company.company if assessment.company else None

            # If assigned_to is a ManyToMany of colleges
            colleges = assessment.assigned_to.all()  # ManyToManyField
            college_names = [college.college for college in colleges]

            # If courses is ManyToManyField
            course_names = [course.name for course in assessment.courses.all()]

            response.append({
                'id': assessment.id,
                'title': assessment.title,
                'company': company_name,
                'colleges': college_names,
                'courses': course_names,
            })

        return Response(response)

    @action(detail=False, methods=['get'], url_path='assessment/(?P<assessment_id>[^/.]+)')
    def assessment_results(self, request, assessment_id=None):
        if not request.user.is_superuser:
            return Response({"detail": "Unauthorized"}, status=403)

        try:
            assessment = Assessment.objects.get(id=assessment_id)
        except Assessment.DoesNotExist:
            return Response({"detail": "Assessment not found"}, status=404)

        attempts = AssessmentAttempt.objects.filter(assessment=assessment)

        results = []
        for attempt in attempts:
            user = attempt.student  # this might be a User instance
            student = getattr(user, 'student', None) 

            result_data = {
                'student_email': user.email,
                'student_name': getattr(user, 'name', user.get_full_name()),
                'regnumber': student.regnumber if student else 'N/A',
                'assessment_title': assessment.title,
                'score': attempt.score,
                'percentage': round((attempt.score / assessment.calculate_max_score()) * 100, 2)
                    if assessment.calculate_max_score() > 0 else 0,
                'company': assessment.company.company if assessment.company else "N/A",
                'college': student.college if hasattr(student, 'college') and student.college else "N/A",
                'course': student.course.name if hasattr(student, 'course') and student.course else "N/A",
            }
            results.append(result_data)

        serializer = AssessmentResultSerializer(results, many=True)
        return Response(serializer.data)



class RecruiterAssessmentResultsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def get_company(self, user):
        """Return the company for a recruiter user."""
        if user.user_type == 'COMPANY' and hasattr(user, 'company_user'):
            return user.company_user.company
        return None

    def list(self, request):
        """
        List all assessments created by the currently logged-in recruiter (company user).
        """
        company = self.get_company(request.user)
        if not company:
            return Response({"detail": "Unauthorized or company not found"}, status=403)

        # Filter assessments by the recruiter's company
        assessments = Assessment.objects.filter(company=company).prefetch_related('assigned_to', 'courses')

        response = []
        for assessment in assessments:
            college_names = [college.college for college in assessment.assigned_to.all()]
            course_names = [course.name for course in assessment.courses.all()]
            response.append({
                'id': assessment.id,
                'title': assessment.title,
                'company': company.company,
                'colleges': college_names,
                'courses': course_names,
            })

        return Response(response)

    @action(detail=False, methods=['get'], url_path='assessment/(?P<assessment_id>[^/.]+)')
    def assessment_results(self, request, assessment_id=None):
        """
        Return student results for a specific assessment created by the recruiter.
        Only results from assessments belonging to the recruiter's company are shown.
        """
        company = self.get_company(request.user)
        if not company:
            return Response({"detail": "Unauthorized or company not found"}, status=403)

        try:
            assessment = Assessment.objects.get(id=assessment_id, company=company)
        except Assessment.DoesNotExist:
            return Response({"detail": "Assessment not found or not authorized"}, status=404)

        attempts = AssessmentAttempt.objects.filter(assessment=assessment)

        results = []
        for attempt in attempts:
            user = attempt.student  # this might be a User instance
            student = getattr(user, 'student', None) 

            result_data = {
                'student_email': user.email,
                'student_name': getattr(user, 'name', user.get_full_name()),
                'regnumber': student.regnumber if student else 'N/A',
                'assessment_title': assessment.title,
                'score': attempt.score,
                'percentage': round((attempt.score / assessment.calculate_max_score()) * 100, 2)
                    if assessment.calculate_max_score() > 0 else 0,
                'company': company.company,
                'college': student.college if hasattr(student, 'college') and student.college else "N/A",
                'course': student.course.name if hasattr(student, 'course') and student.course else "N/A",
            }

            results.append(result_data)

        serializer = AssessmentResultSerializer(results, many=True)
        return Response(serializer.data)



class TpoAssessmentResultViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def get_college(self, user):
        """Return the college for a placement officer (TPO) user."""
        if user.user_type == 'COLLEGE' and hasattr(user, 'college_user'):
            return user.college_user.college
        return None

    def list(self, request):
        """
        List all assessments assigned to the TPO's college with student results.
        """
        college = self.get_college(request.user)
        if not college:
            return Response({"error": "User is not associated with any college."}, status=403)

        results_data = []

        assessments = Assessment.objects.filter(assigned_to=college).prefetch_related('assigned_to', 'courses', 'company')

        for assessment in assessments:
            attempts = AssessmentAttempt.objects.filter(assessment=assessment)

            result_list = []
            for attempt in attempts:
                student = attempt.student
                user = getattr(student, 'user', student)

                result_list.append({
                    'student_email': user.email,
                    'student_name': getattr(user, 'name', user.get_full_name()),
                    'score': attempt.score,
                    'percentage': round((attempt.score / assessment.calculate_max_score()) * 100, 2)
                    if assessment.calculate_max_score() > 0 else 0
                })

            results_data.append({
                'assessment_id': assessment.id,
                'assessment_title': assessment.title,
                'subject': assessment.subject,
                'assigned_colleges': [c.college for c in assessment.assigned_to.all()],
                'assigned_courses': [course.name for course in assessment.courses.all()],
                'company': assessment.company.company if assessment.company else None,
                'results': result_list
            })

        return Response(results_data)

    @action(detail=False, methods=['get'], url_path='assessment/(?P<assessment_id>\d+)')
    def assessment_results(self, request, assessment_id=None):
        """
        Return student results for a specific assessment, only if the assessment was assigned to the TPO's college.
        """
        college = self.get_college(request.user)
        if not college:
            return Response({"detail": "Unauthorized or college not found"}, status=403)

        try:
            assessment = Assessment.objects.get(id=int(assessment_id), assigned_to=college)
        except Assessment.DoesNotExist:
            return Response({"detail": "Assessment not found or not assigned to your college"}, status=404)

        
        attempts = AssessmentAttempt.objects.filter(
            assessment=assessment,
            student__in=StudentRecord.objects.filter(collegeid=request.user.get_profile().college.collegeid).values('user')
        )
        results = []
        for attempt in attempts:
            user = attempt.student  # this might be a User instance
            student = getattr(user, 'student', None)


            result_data = {
                'student_email': student.email,
                'student_name': getattr(user, 'name', user.get_full_name()),
                'regnumber':student.regnumber if student else 'N/A',
                'assessment_title': assessment.title,
                'score': attempt.score,
                'percentage': round((attempt.score / assessment.calculate_max_score()) * 100, 2)
                    if assessment.calculate_max_score() > 0 else 0,
                'company': assessment.company.company if assessment.company else None,
                'college': student.college if hasattr(student, 'college') and student.college else "N/A",
                'course': student.course.name if hasattr(student, 'course') and student.course else "N/A",
            }

            results.append(result_data)

        serializer = AssessmentResultSerializer(results, many=True)
        return Response(serializer.data)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def student_info(request):
    try:
        student = StudentRecord.objects.get(user=request.user)
        serializer = StudentRecordSerializer(student)
        return Response(serializer.data)
    except StudentRecord.DoesNotExist:
        return Response({"detail": "Student record not found"}, status=404)


class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.user_type != User.UserType.STUDENT:
            return Response({"detail": "Not authorized"}, status=status.HTTP_403_FORBIDDEN)

        student = getattr(request.user, 'student', None)
        if not student:
            return Response({"detail": "Student profile not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = StudentProfileSerializer(student)
        data = serializer.data
        data['profile_pic'] = request.build_absolute_uri(request.user.profile_pic.url) if request.user.profile_pic else None
        return Response(data)

    def put(self, request):
        if request.user.user_type != User.UserType.STUDENT:
            return Response({"detail": "Not authorized"}, status=status.HTTP_403_FORBIDDEN)

        student = getattr(request.user, 'student', None)
        if not student:
            return Response({"detail": "Student profile not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = StudentProfileSerializer(student, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()

            profile_pic = request.FILES.get('profile_pic')
            if profile_pic:
                request.user.profile_pic = profile_pic
                request.user.save()

            data = serializer.data
            data['profile_pic'] = request.build_absolute_uri(request.user.profile_pic.url) if request.user.profile_pic else None
            return Response(data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
