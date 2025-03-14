# from rest_framework import viewsets
# from .models import College
# from .serializers import CollegeSerializer

# class CollegeViewSet(viewsets.ModelViewSet):
#     queryset = College.objects.all()
#     serializer_class = CollegeSerializer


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

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        data = serializer.data
        
        # ✅ Include available courses in response
        data["available_courses"] = [
            {"id": course.id, "name": course.name} for course in instance.courses.all()
        ]

        return Response(data)