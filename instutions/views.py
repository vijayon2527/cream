from rest_framework import viewsets
from .models import College
from .serializers import CollegeSerializer, CollegeListSerializer

class CollegeViewSet(viewsets.ModelViewSet):
    queryset = College.objects.all()

    def get_serializer_class(self):
        """Use different serializers for list and detail views."""
        if self.action == 'list':  # For listing colleges
            return CollegeListSerializer
        return CollegeSerializer  # For create/update/delete


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.models import CollegeUser
from .serializers import CollegeSerializer

class CollegeProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            college_user = CollegeUser.objects.get(user=request.user)
            college_data = CollegeSerializer(college_user.college).data
            return Response(college_data, status=200)
        except CollegeUser.DoesNotExist:
            return Response({"error": "User is not associated with any college."}, status=404)




from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.models import CollegeUser
from .serializers import CourseSerializer

class CollegeCoursesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            # Fetch the college of the logged-in user
            college_user = CollegeUser.objects.get(user=request.user)
            college = college_user.college

            # Retrieve courses associated with this college
            courses = college.courses.all()
            course_data = CourseSerializer(courses, many=True).data

            return Response({"college": college.college, "courses": course_data}, status=200)

        except CollegeUser.DoesNotExist:
            return Response({"error": "User is not associated with any college."}, status=404)

