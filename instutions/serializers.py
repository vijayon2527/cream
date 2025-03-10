from rest_framework import serializers
from .models import College
from courses.models import Course



class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "name"]  # ✅ Include both ID & name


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