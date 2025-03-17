from rest_framework import serializers
from .models import StudentRecord, Course, College

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'name']

class StudentRecordSerializer(serializers.ModelSerializer):
    course = serializers.PrimaryKeyRelatedField(queryset=Course.objects.all(), required=True)  
    college = serializers.PrimaryKeyRelatedField(read_only=True)  
    available_courses = serializers.SerializerMethodField()  # Fetch only available courses

    class Meta:
        model = StudentRecord
        fields = '__all__'  # Include available_courses in API response

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            if hasattr(request.user, 'college_user'):  
                college = request.user.college_user.college
                self.fields['course'].queryset = Course.objects.filter(colleges=college)  # ✅ Fix: ManyToMany filter

    def get_available_courses(self, obj):
        """Return courses linked to the logged-in user's college."""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            if hasattr(request.user, 'college_user'):  
                college = request.user.college_user.college
                courses = Course.objects.filter(colleges=college)  # ✅ Fix: ManyToMany filter
                return CourseSerializer(courses, many=True).data
        return []
