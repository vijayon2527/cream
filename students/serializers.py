from rest_framework import serializers
from .models import StudentRecord, Course
from assessments.models import *
from rest_framework import serializers
import csv
import io
from .models import StudentRecord, Course, College
from django.db import transaction
from django.utils.dateparse import parse_date
from users.models import *


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'name']


class StudentRecordSerializer(serializers.ModelSerializer):
    course = serializers.PrimaryKeyRelatedField(queryset=Course.objects.all(), required=True)  
    college = serializers.PrimaryKeyRelatedField(read_only=True)  
    available_courses = serializers.SerializerMethodField()  

    class Meta:
        model = StudentRecord
        fields = '__all__'  

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            if hasattr(request.user, 'college_user'):  
                college = request.user.college_user.college
                self.fields['course'].queryset = Course.objects.filter(colleges=college)  

    def get_available_courses(self, obj):
        """Return courses linked to the logged-in user's college."""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            if hasattr(request.user, 'college_user'):  
                college = request.user.college_user.college
                courses = Course.objects.filter(colleges=college)  
                return CourseSerializer(courses, many=True).data
        return []
        


class StudentCSVUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    course_code = serializers.CharField(write_only=True)  

    def validate_file(self, file):
        """Ensure the uploaded file is a CSV."""
        if not file.name.endswith('.csv'):
            raise serializers.ValidationError("Only CSV files are allowed.")
        return file
    def validate_regnumber(self, value):
        if StudentRecord.objects.filter(regnumber=value).exists():
            raise serializers.ValidationError("This registration number already exists.")
        return value

    def validate_email(self, value):
        if StudentRecord.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    def validate_phone_number(self, value):
        if StudentRecord.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError("This phone number is already in use.")
        return value

    def validate_aadhar_number(self, value):
        if StudentRecord.objects.filter(aadhar_number=value).exists():
            raise serializers.ValidationError("This Aadhar number is already in use.")
        return value

    def validate_course_code(self, course_code):
        """Ensure the provided course code exists."""
        try:
            return Course.objects.get(id=course_code)  
        except Course.DoesNotExist:
            raise serializers.ValidationError(f"Course with code '{course_code}' does not exist.")
            
   
    
    def create(self, validated_data):
        file = validated_data.get("file")
        course = validated_data.get("course_code")
        course_code=course.code
        request = self.context.get("request")

        if not request or not hasattr(request.user, "college_user"):
            raise serializers.ValidationError("User must be a college user to upload students.")

        college = request.user.college_user.college
        decoded_file = file.read().decode("utf-8")
        io_string = io.StringIO(decoded_file)
        reader = csv.DictReader(io_string)

        created_students = []
        skipped_students = []

        for row in reader:
            try:
                email = (row.get("email") or "").strip()
                regnumber = (row.get("regnumber") or "").strip()
                first_name = (row.get("first_name") or "Unknown").strip()
                last_name = (row.get("last_name") or "").strip()
                aadhar = (row.get("aadhar") or "").strip()
                mobile = (row.get("phone_number") or "").strip()
                date_of_birth = (row.get("date_of_birth") or "").strip()
                collegeid = (row.get("collegeid") or "").strip()
                gender = (row.get("gender") or "").strip()

                if not email or not regnumber:
                    skipped_students.append({"reason": "Missing email or regnumber", "row": row})
                    continue

                if User.objects.filter(email=email).exists():
                    skipped_students.append({"reason": "Email already exists", "email": email})
                    continue

                if StudentRecord.objects.filter(regnumber=regnumber).exists():
                    skipped_students.append({"reason": "Regnumber already exists", "regnumber": regnumber})
                    continue

                if aadhar and StudentRecord.objects.filter(aadhar=aadhar).exists():
                    skipped_students.append({"reason": "Aadhar already exists", "aadhar": aadhar})
                    continue

                if mobile and StudentRecord.objects.filter(mobile=mobile).exists():
                    skipped_students.append({"reason": "Phone number already exists", "mobile": mobile})
                    continue

                with transaction.atomic():
                    student_user = User.objects.create_user(
                        email=email,
                        password="vijay",
                        first_name=first_name,
                        last_name=last_name,
                        user_type=User.UserType.STUDENT,
                    )

                    student = StudentRecord.objects.create(
                        user=student_user,
                        email=email,
                        regnumber=regnumber,
                        first_name=first_name,
                        last_name=last_name,
                        date_of_birth=date_of_birth,
                        aadhar=aadhar,
                        mobile=mobile,
                        college=college,
                        collegeid=collegeid,
                        course=course,
                        courseid=course_code,
                        gender=gender

                    )

                    created_students.append({
                        "email": email,
                        "student_id": student.id
                    })

            except Exception as e:
                skipped_students.append({"error": str(e), "row": row})

        return {
            "students_created": created_students,
            "students_skipped": skipped_students
        }
    

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']

class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'question_type', 'content', 'points', 'options']
        

class StudentAssessmentSerializer(serializers.ModelSerializer):
    is_confirmed = serializers.SerializerMethodField()
    questions = QuestionSerializer(many=True, read_only=True)
    courses = serializers.SerializerMethodField()
    assigned_to = serializers.SerializerMethodField()


    class Meta:
        model = Assessment
        fields = [
            'id', 'title', 'subject', 'duration',
            'assigned_date', 'assigned_time', 'is_confirmed', 'questions','courses','assigned_to'
        ]
    
    def get_assigned_to(self, obj):
        user = self.context['request'].user
        student = getattr(user, 'student', None)
        if student and student.college in obj.assigned_to.all():
            return [student.college.college]  # show only that one college
        return []



    def get_is_confirmed(self, obj):
        user = self.context['request'].user
        if hasattr(user, 'student'):
            return user.student.college in obj.confirmed_by.all()
        return False
    
    def get_is_attempted(self, obj):
        user = self.context['request'].user
        return AssessmentAttempt.objects.filter(student=user, assessment=obj).exists()
    
    def get_courses(self, obj):
        user = self.context['request'].user
        if hasattr(user, 'student'):
            course = user.student.course
            if course in obj.courses.all():
                return [course.name]  # Only the student's course name
        return []


class StudentAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssessmentAnswer
        fields = ['question', 'selected_option']


class CourseSerializer(serializers.ModelSerializer):
    colleges = serializers.StringRelatedField(many=True) 

    class Meta:
        model = Course
        fields = ['id', 'name', 'colleges']


class AssessmentAttemptSerializer(serializers.ModelSerializer):
    answers = StudentAnswerSerializer(many=True)

    class Meta:
        model = AssessmentAttempt
        fields = ['id', 'assessment', 'started_at', 'completed_at', 'score', 'answers']
        read_only_fields = ['id', 'score', 'completed_at', 'started_at']

    def create(self, validated_data):
        answers_data = validated_data.pop('answers')
        attempt = AssessmentAttempt.objects.create(**validated_data)

        for answer_data in answers_data:
            AssessmentAnswer.objects.create(attempt=attempt, **answer_data)

        attempt.complete()

        return attempt


class CollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = ['id', 'name']

from rest_framework import generics

class CourseListByCollegeView(generics.ListAPIView):
    serializer_class = CourseSerializer

    def get_queryset(self):
        college_id = self.request.query_params.get('college_id')
        if college_id:
            return Course.objects.filter(colleges__id=college_id)
        return Course.objects.all()


class AssessmentResultSerializer(serializers.Serializer):
    student_email = serializers.EmailField()
    student_name = serializers.CharField()
    regnumber = serializers.CharField() 
    assessment_title = serializers.CharField()
    score = serializers.IntegerField()
    percentage = serializers.FloatField()
    company = serializers.CharField()
    college = serializers.CharField()
    course = serializers.CharField()


class CollegeResultsSerializer(serializers.Serializer):
    course_name = serializers.CharField()
    results = AssessmentResultSerializer(many=True)




class StudentProfileSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    college = serializers.CharField(source='college.college', read_only=True)
    course_name = serializers.CharField(source='course.name', read_only=True)
    profile_pic = serializers.ImageField(required=False)  # Writable

    class Meta:
        model = StudentRecord
        fields = [
            'id', 'user', 'first_name', 'last_name', 'regnumber', 'email',
            'mobile', 'aadhar', 'date_of_birth', 'gender',
            'collegeid', 'college', 'courseid', 'course_name', 'profile_pic'
        ]
        extra_kwargs = {
            field: {'required': False, 'allow_null': True}
            for field in [
                'first_name', 'last_name', 'regnumber', 'email',
                'mobile', 'aadhar', 'date_of_birth', 'gender',
                'collegeid', 'courseid', 'profile_pic'
            ]
        }
