from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import *
from .serializers import *
from rest_framework import viewsets

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")  
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

class AssessmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssessmentSerializer
    permission_classes = [IsAuthenticated]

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



from rest_framework.decorators import action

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
        """Custom action to get questions by assessment."""
        assessment = self.get_object()
        questions = Question.objects.filter(assessment=assessment)
        serializer = self.get_serializer(questions, many=True)
        return Response(serializer.data)

class OptionViewSet(viewsets.ModelViewSet):
    queryset = Option.objects.all()
    serializer_class = OptionSerializer