from rest_framework import serializers
from .models import College
from courses.models import Course
from users.models import CollegeUser




class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'

    # def to_representation(self, instance):
    #     from assessments.models import Assessment
    #     cuser=CollegeUser.objects.get(user_id=33)
    #     assssment = Assessment.objects.filter(assigned_to=cuser.college)
    #     print(assssment)
    #     return super().to_representation(instance)

class CollegeSerializer(serializers.ModelSerializer):
    courses = serializers.PrimaryKeyRelatedField(queryset=Course.objects.all(), many=True)  # Use PKs as the selection field

    class Meta:
        model = College
        fields = '__all__'

class CollegeListSerializer(serializers.ModelSerializer):
    # ✅ Nested serializer for read operations
    courses = CourseSerializer(many=True, read_only=True)

    class Meta:
        model = College
        fields = '__all__'
    

class CollegeUserSerializer(serializers.ModelSerializer):
    college = CollegeSerializer()  # Nested serializer to include college details

    class Meta:
        model = CollegeUser
        fields = ['user', 'college']



class AssignCourseSerializer(serializers.Serializer):
    courses = serializers.ListField(child=serializers.IntegerField(), write_only=True)

    def update(self, instance, validated_data):
        courses = validated_data.get('courses', [])
        instance.courses.set(courses)  # Assign courses to college
        return instance