from rest_framework import status
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import *
from .serializers import *
from rest_framework import viewsets
from rest_framework.decorators import action

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")  
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

class AssessmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssessmentSerializer
    permission_classes = [IsAuthenticated]
    queryset = Assessment.objects.all()

    def get_queryset(self):
        """Return only assessments for the logged-in user's company."""
        user = self.request.user
        company_user = getattr(user, 'company_user', None)

        if company_user and company_user.company:
            return Assessment.objects.filter(company=company_user.company)
        
        return Assessment.objects.none()  # No company, no data

    def perform_create(self, serializer):
        """Automatically assign company and creator when creating an assessment."""
        user = self.request.user
        company_user = getattr(user, 'company_user', None)

        if not company_user or not company_user.company:
            raise serializers.ValidationError("User is not associated with any company.")

        # Auto-assign values
        serializer.save(company=company_user.company, created_by=user)
    
    def update(self, request, *args, **kwargs):
        """Override default update to handle custom logic."""
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)

        # Validate and save the updated instance
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        return Response(serializer.data, status=status.HTTP_200_OK) 
    
    def patch(self, request, *args, **kwargs):
        instance = self.get_object()
        data = request.data

        # Update only the fields that are provided
        if 'assigned_to' in data:
            instance.assigned_to = data['assigned_to']

        if 'courses' in data:
            instance.courses = data['courses']

        instance.save()
        return Response({"message": "Assessment updated successfully"}, status=status.HTTP_200_OK)


    @action(detail=False, methods=["get"], url_path="courses-by-college")
    def get_courses_by_college(self, request):
        college_ids = request.query_params.get("college_id")
        if not college_ids:
            return Response({"error": "college_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Support comma-separated values: ?college_id=1,2,3
            id_list = [int(cid.strip()) for cid in college_ids.split(",") if cid.strip().isdigit()]
            courses = Course.objects.filter(colleges__id__in=id_list).distinct()
            serializer = CourseSerializer(courses, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import generics, permissions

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


from rest_framework.generics import ListAPIView

class QuestionsByQuestionPaperView(ListAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        question_paper_id = self.kwargs["question_paper_id"]
        return Question.objects.filter(assessment__question_paper_id=question_paper_id)