from rest_framework import serializers
from .models import StudentRecord, Course, College
from assessments.models import AssessmentAttempt,AssessmentAnswer,Assessment,Question,Option
from rest_framework import serializers
import csv
import io
from .models import StudentRecord, Course, College
from django.db import transaction
from rest_framework import generics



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
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            if hasattr(request.user, 'college'):  # Assuming the user has a 'college' field
                self.fields['course'].queryset = Course.objects.filter(college=request.user.college)


class StudentCSVUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    course_code = serializers.CharField(write_only=True)  # Expecting course code instead of course ID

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
            return Course.objects.get(id=course_code)  # Lookup by code instead of ID
        except Course.DoesNotExist:
            raise serializers.ValidationError(f"Course with code '{course_code}' does not exist.")

    def create(self, validated_data):
        """Read CSV file and create student records efficiently."""
        file = validated_data['file']
        course = validated_data['course_code']  # Course object itself
        course_code = course.code

        decoded_file = file.read().decode('utf-8')
        reader = csv.DictReader(io.StringIO(decoded_file))
        
        students = []
        errors = []

        for row in reader:
            try:
                regnumber = row.get("regnumber")
                first_name = row.get("firstname")
                college_id = row.get("collegeid")  # If needed

                if not regnumber or not first_name:
                    raise ValueError("Missing required fields.")
                
                students.append(StudentRecord(
                    regnumber=regnumber,
                    first_name=first_name,
                    last_name=row.get("lastname"),
                    date_of_birth=row.get("birthdate"),
                    gender=row.get("gender"),
                    aadhar=row.get("aadhar"),
                    mobile=row.get("mobile"),
                    email=row.get("email"),
                    collegeid=row.get("collegeid"),
                    courseid=course_code,
                    date=row.get("date"),
                ))

            except Exception as e:
                errors.append({"row": row, "error": str(e)})

        if errors:
            raise serializers.ValidationError({"errors": errors})

        with transaction.atomic():
            StudentRecord.objects.bulk_create(students)

        return {"message": f"{len(students)} students uploaded successfully!"}
    

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']

# Question with options
class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'question_type', 'content', 'points', 'options']
        

# Assessment for students with related questions
class StudentAssessmentSerializer(serializers.ModelSerializer):
    is_confirmed = serializers.SerializerMethodField()
    questions = QuestionSerializer(many=True, read_only=True)
    courses = serializers.SerializerMethodField()


    class Meta:
        model = Assessment
        fields = [
            'id', 'title', 'subject', 'duration',
            'assigned_date', 'assigned_time', 'is_confirmed', 'questions','courses'
        ]

    def get_is_confirmed(self, obj):
        user = self.context['request'].user
        if hasattr(user, 'student'):
            return user.student.college in obj.confirmed_by.all()
        return False
    
    def get_is_attempted(self, obj):
        user = self.context['request'].user
        return AssessmentAttempt.objects.filter(student=user, assessment=obj).exists()
    
    def get_courses(self, obj):
        return [course.name for course in obj.courses.all()]



# Each student answer (submitted option for a question)
class StudentAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssessmentAnswer
        fields = ['question', 'selected_option']


class CourseSerializer(serializers.ModelSerializer):
    colleges = serializers.StringRelatedField(many=True)  # or use another serializer if you want more info

    class Meta:
        model = Course
        fields = ['id', 'name', 'colleges']


# Submit assessment attempt along with answers
class AssessmentAttemptSerializer(serializers.ModelSerializer):
    answers = StudentAnswerSerializer(many=True)

    class Meta:
        model = AssessmentAttempt
        fields = ['id', 'assessment', 'started_at', 'completed_at', 'score', 'answers']
        read_only_fields = ['id', 'score', 'completed_at', 'started_at']

    def create(self, validated_data):
        answers_data = validated_data.pop('answers')
        student = self.context['request'].user
        attempt = AssessmentAttempt.objects.create(student=student, **validated_data)

        for answer_data in answers_data:
            AssessmentAnswer.objects.create(attempt=attempt, **answer_data)

        # Optionally trigger auto-completion and scoring
        attempt.complete()

        return attempt


class CollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = ['id', 'name']

class CourseListByCollegeView(generics.ListAPIView):
    serializer_class = CourseSerializer

    def get_queryset(self):
        college_id = self.request.query_params.get('college_id')
        if college_id:
            return Course.objects.filter(colleges__id=college_id)
        return Course.objects.all()

class AssessmentResultSerializer(serializers.Serializer):
    student_email = serializers.EmailField()
    student_name = serializers.CharField()  # Add this if not present
    assessment_title = serializers.CharField()
    score = serializers.IntegerField()
    percentage = serializers.FloatField()

class CollegeResultsSerializer(serializers.Serializer):
    course_name = serializers.CharField()
    results = AssessmentResultSerializer(many=True)
