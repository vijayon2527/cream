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

