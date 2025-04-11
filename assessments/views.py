from .models import *
from .serializers import *
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework import status,viewsets,generics, permissions
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import generics, permissions
from rest_framework.views import APIView
User = get_user_model()
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import ValidationError
from datetime import datetime


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")  
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]




# class AssessmentViewSet(viewsets.ModelViewSet):
#     serializer_class = AssessmentSerializer
#     permission_classes = [IsAuthenticated]
#     queryset = Assessment.objects.all()

#     def get_queryset(self):
#         user = self.request.user

#         # If it's a company user, return their company's assessments
#         company_user = getattr(user, 'company_user', None)
#         if company_user and company_user.company:
#             return Assessment.objects.filter(company=company_user.company)

#         # If it's a college user, return all assigned assessments
#         college_user = getattr(user, 'college_user', None)
#         if college_user and college_user.college:
#             return Assessment.objects.filter(assigned_to=college_user.college)

#         return Assessment.objects.none()


#     def perform_create(self, serializer):
#         """Automatically assign company and creator when creating an assessment."""
#         user = self.request.user
#         company_user = getattr(user, 'company_user', None)

#         if not company_user or not company_user.company:
#             raise serializers.ValidationError("User is not associated with any company.")

#         # Auto-assign values
#         serializer.save(company=company_user.company, created_by=user)
    
#     def update(self, request, *args, **kwargs):
#         """Override default update to handle custom logic."""
#         instance = self.get_object()
#         serializer = self.get_serializer(instance, data=request.data, partial=True)

#         # Validate and save the updated instance
#         serializer.is_valid(raise_exception=True)
#         self.perform_update(serializer)

#         return Response(serializer.data, status=status.HTTP_200_OK) 
    
#     def patch(self, request, *args, **kwargs):
#         instance = self.get_object()
#         data = request.data

#         # Update only the fields that are provided
#         if 'assigned_to' in data:
#             instance.assigned_to = data['assigned_to']

#         if 'courses' in data:
#             instance.courses = data['courses']

#         instance.save()
#         return Response({"message": "Assessment updated successfully"}, status=status.HTTP_200_OK)

#     @action(detail=True, methods=['patch'], url_path='confirm')
#     def confirm_assessment(self, request, pk=None):
#         try:
#             # Bypass self.get_object() and fetch manually
#             assessment = Assessment.objects.get(pk=pk)

#             college_user = CollegeUser.objects.get(user=request.user)
#             college = college_user.college

#             assessment.confirmed_by.add(college)
#             assessment.save()

#             Notification.objects.create(
#                 user=assessment.created_by,
#                 message=f"{college.college} has confirmed the assessment '{assessment.title}'"
#             )

#             return Response({'message': 'Assessment confirmed.'}, status=status.HTTP_200_OK)
        
#         except Assessment.DoesNotExist:
#             return Response({'error': 'Assessment not found.'}, status=status.HTTP_404_NOT_FOUND)
#         except CollegeUser.DoesNotExist:
#             return Response({'error': 'User is not a CollegeUser'}, status=status.HTTP_403_FORBIDDEN)
#         except Exception as e:
#             return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    
        
#     @action(detail=False, methods=["get"], url_path="courses-by-college")
#     def get_courses_by_college(self, request):
#         college_ids = request.query_params.get("college_id")
#         if not college_ids:
#             return Response({"error": "college_id is required"}, status=status.HTTP_400_BAD_REQUEST)

#         try:
#             # Support comma-separated values: ?college_id=1,2,3
#             id_list = [int(cid.strip()) for cid in college_ids.split(",") if cid.strip().isdigit()]
#             courses = Course.objects.filter(colleges__id__in=id_list).distinct()
#             serializer = CourseSerializer(courses, many=True)
#             return Response(serializer.data)
#         except Exception as e:
#             return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)





class AssessmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssessmentSerializer
    permission_classes = [IsAuthenticated]
    queryset = Assessment.objects.all()

    def get_queryset(self):
        user = self.request.user

        # Recruiter: return company assessments
        company_user = getattr(user, 'company_user', None)
        if company_user and company_user.company:
            return Assessment.objects.filter(company=company_user.company)

        # TPO: return assessments assigned to their college
        college_user = getattr(user, 'college_user', None)
        if college_user and college_user.college:
            return Assessment.objects.filter(assigned_to=college_user.college)

        return Assessment.objects.none()

    def perform_create(self, serializer):
        """Assign assessment to company and notify TPOs of assigned colleges."""
        user = self.request.user
        company_user = getattr(user, 'company_user', None)

        if not company_user or not company_user.company:
            raise serializers.ValidationError("User is not associated with a company.")

        assessment = serializer.save(company=company_user.company, created_by=user)

        # Notify Placement Officers of assigned colleges
        for college in assessment.assigned_to.all():
            placement_officer = User.objects.filter(
                college_user__college=college,
                college_user__role='PLACEMENT_OFFICER'  # use actual string if Enum not available
            ).first()

            if placement_officer:
                Notification.objects.create(
                    user=placement_officer,
                    college=college,
                    message=f"{user.get_full_name()} assigned assessment '{assessment.title}' to your college."
                )

    def update(self, request, *args, **kwargs):
        """Allow full or partial update."""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def partial_update(self, request, *args, **kwargs):
        """PATCH: Support for partial update."""
        return self.update(request, *args, **kwargs, partial=True)

    @action(detail=True, methods=['patch'], url_path='confirm')
    def confirm_assessment(self, request, pk=None):
        """
        TPO confirms an assessment with assigned date & time.
        Sends confirmation notification to recruiter.
        """
        assessment = get_object_or_404(Assessment, pk=pk)

        try:
            college_user = CollegeUser.objects.get(user=request.user)
            college = college_user.college

            if college in assessment.confirmed_by.all():
                return Response({'message': 'Assessment already confirmed by this college.'}, status=status.HTTP_400_BAD_REQUEST)

            assigned_date = request.data.get("assigned_date")
            assigned_time = request.data.get("assigned_time")

            if not assigned_date or not assigned_time:
                return Response({'error': 'assigned_date and assigned_time are required'}, status=status.HTTP_400_BAD_REQUEST)

            assessment.assigned_date = assigned_date
            assessment.assigned_time = assigned_time
            assessment.confirmed_by.add(college)
            assessment.save()

            # Notify recruiter
            Notification.objects.create(
                user=assessment.created_by,
                college=college,
                message=f"{college.college} has confirmed the assessment '{assessment.title}'."
            )

            return Response({'message': 'Assessment confirmed with schedule.'}, status=status.HTTP_200_OK)

        except CollegeUser.DoesNotExist:
            return Response({'error': 'User is not a CollegeUser'}, status=status.HTTP_403_FORBIDDEN)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=["get"], url_path="courses-by-college")
    def get_courses_by_college(self, request):
        college_ids = request.query_params.get("college_id")
        if not college_ids:
            return Response({"error": "college_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            id_list = [int(cid.strip()) for cid in college_ids.split(",") if cid.strip().isdigit()]
            courses = Course.objects.filter(colleges__id__in=id_list).distinct()
            serializer = CourseSerializer(courses, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer

    def get_serializer_class(self):
        if self.action in ['create', 'update']:
            return QuestionCreateSerializer
        return QuestionSerializer

    def get_queryset(self):
        """Override to filter questions based on assessment."""
        assessment_id = self.kwargs.get('assessment_id')
        if assessment_id:
            return Question.objects.filter(assessment_id=assessment_id)
        return super().get_queryset()

    @action(detail=True, methods=['get'])
    def assessment_questions(self, request, *args, **kwargs):
        """Custom action to get questions by assessment, including question_paper_id."""
        try:
            assessment = Assessment.objects.get(id=kwargs['pk'])
            questions = Question.objects.filter(assessment=assessment)
            serializer = self.get_serializer(questions, many=True)

            return Response({
                "question_paper_id": assessment.question_paper_id,  # Include question paper ID
                "questions": serializer.data
            })
        except Assessment.DoesNotExist:
            return Response({"error": "Assessment not found"}, status=404)


class OptionViewSet(viewsets.ModelViewSet):
    queryset = Option.objects.all()
    serializer_class = OptionSerializer



class CollegeUserAssessmentView(generics.ListAPIView):
    """
    View to fetch assessments assigned to a specific College User.
    """
    serializer_class = CollegeUserAssessmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        try:
            college_user = CollegeUser.objects.get(user=user)
            return Assessment.objects.filter(assigned_to=college_user.college)
        except CollegeUser.DoesNotExist:
            return Assessment.objects.none()  # Return empty queryset if user is not a college user


class QuestionsByQuestionPaperView(ListAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        question_paper_id = self.kwargs["question_paper_id"]
        return Question.objects.filter(assessment__question_paper_id=question_paper_id)
    

class SuperAdminAssessmentHistoryView(generics.ListAPIView):
    """
    View for Super Admin to see all assessments and their assignment history.
    """
    queryset = Assessment.objects.all().order_by("-created_at")
    serializer_class = SuperAdminAssessmentHistorySerializer
    permission_classes = [permissions.IsAuthenticated]



class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user).order_by('-created_at')

    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response({'status': 'marked as read'})
    


class TpoNotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')


class MarkNotificationAsReadView(APIView):
    def patch(self, request, pk):
        try:
            notification = Notification.objects.get(id=pk, user=request.user)
            notification.is_read = True
            notification.save()
            return Response({"success": "Marked as read"})
        except Notification.DoesNotExist:
            return Response({"error": "Not found"}, status=404)








