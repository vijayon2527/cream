from rest_framework import serializers
from .models import StudentRecord, Course,College

class StudentRecordSerializer(serializers.ModelSerializer):
    course = serializers.PrimaryKeyRelatedField(queryset=Course.objects.all(), required=True)  
    college = serializers.PrimaryKeyRelatedField(read_only=True)  # Make it read-only

    class Meta:
        model = StudentRecord
        fields = '__all__'

    def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)
            request = self.context.get('request')
            if request and request.user.is_authenticated:
                if hasattr(request.user, 'college'):  # Assuming the user has a 'college' field
                    self.fields['course'].queryset = Course.objects.filter(college=request.user.college)