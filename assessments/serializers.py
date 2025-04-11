from rest_framework import serializers
from .models import Question, Option,Category
from rest_framework import serializers
from .models import Assessment
from users.models import *
from courses.models import *
from companies.models import *
from instutions.models import *
from rest_framework import serializers
from .models import Assessment, Category, User


class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.PrimaryKeyRelatedField(many=True, read_only=True)
    parent_name = serializers.CharField(source="parent.name", read_only=True)  # ✅ Fetch Parent Name

    class Meta:
        model = Category
        fields = ["id", "name", "description", "parent", "parent_name", "subcategories"]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = "__all__"


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name','last_name','email']


class CollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = "__all__"


class AssessmentSerializer(serializers.ModelSerializer):
    question_paper_id = serializers.UUIDField(read_only=True)
    confirmed_by = serializers.PrimaryKeyRelatedField(many=True, read_only=True)
    category_detail = CategorySerializer(source="category", read_only=True)
    company_detail = CompanySerializer(source="company", read_only=True)
    created_by_detail = UserSerializer(source="created_by", read_only=True)

    assigned_date = serializers.DateField(required=False, allow_null=True)
    assigned_time = serializers.TimeField(required=False, allow_null=True)


    courses = serializers.PrimaryKeyRelatedField(queryset=Course.objects.all(), many=True, required=False)

    class Meta:
        model = Assessment
        fields = [
            "id", "title", "question_paper_id", "subject", "description", 
            "category_detail", "company_detail", "assigned_to", "created_by_detail",
            "courses", "is_active", "is_timed", "duration", 
            "created_at", "updated_at","confirmed_by","assigned_date","assigned_time"
        ]
        read_only_fields = ["id", "company", "created_by", "company_detail", "created_by_detail"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["category"] = data.pop("category_detail")
        data["company"] = data.pop("company_detail")
        data["created_by"] = data.pop("created_by_detail")
        data['assigned_to_detail'] = CollegeSerializer(instance.assigned_to.all(), many=True).data
        data['confirmed_by_detail'] = UserSerializer(instance.confirmed_by.all(), many=True).data
        return data

    def create(self, validated_data):
        courses = validated_data.pop("courses", None)
        assessment = super().create(validated_data)
        if courses:
            assessment.courses.set(courses)
        return assessment

    def update(self, instance, validated_data):
        # Update basic fields
        instance.title = validated_data.get("title", instance.title)
        instance.subject = validated_data.get("subject", instance.subject)
        instance.description = validated_data.get("description", instance.description)
        instance.is_active = validated_data.get("is_active", instance.is_active)
        instance.is_timed = validated_data.get("is_timed", instance.is_timed)
        instance.duration = validated_data.get("duration", instance.duration)

        # Set assigned_to if provided
        if "assigned_to" in validated_data:
            instance.assigned_to.set(validated_data.pop("assigned_to"))

        # Set courses if provided
        if "courses" in validated_data:
            courses = validated_data.pop("courses")
            instance.courses.set(courses)

        # Set category if provided
        if "category" in validated_data:
            instance.category = validated_data["category"]

        instance.save()
        return instance


class CourseSerializer(serializers.ModelSerializer):
    colleges = serializers.StringRelatedField(many=True)  # or use another serializer if you want more info

    class Meta:
        model = Course
        fields = ['id', 'name', 'colleges']


class CollegeUserAssessmentSerializer(serializers.ModelSerializer):
    company = CompanySerializer()
    assigned_to = serializers.SerializerMethodField()
    courses = serializers.SerializerMethodField()
    company_detail = CompanySerializer(source="company", read_only=True)
    is_confirmed = serializers.SerializerMethodField()

    """Serializer for fetching assessments assigned to a specific College User."""
    class Meta:
        model = Assessment
        fields = ["id", "title", "subject", "description", 
                  "duration", "created_at",'question_paper_id',"is_confirmed",
                  'company_detail',"assigned_to","courses",'company',"assigned_date","assigned_time"]
    
    def get_company(self, obj):
        return obj.company if obj.company else None

    def get_assigned_to(self, obj):
        return [college.college for college in obj.assigned_to.all()]

    def get_courses(self, obj):
        return [course.name for course in obj.courses.all()]
        

    def to_representation(self, instance):
        request = self.context.get("request")
        data = super().to_representation(instance)

        if request and request.user.is_authenticated:
            try:
                college_user = CollegeUser.objects.get(user=request.user)
                college = college_user.college

                if college in instance.assigned_to.all():
                    return data  # Return assessment details
                else:
                    return {}  # Return empty object if assessment is not assigned
            except CollegeUser.DoesNotExist:
                return {}  # Return empty object if user is not a CollegeUser

        return data
    
    def get_is_confirmed(self, obj):
        user = self.context.get("request").user
        college_user = CollegeUser.objects.get(user=user)
        return college_user.college in obj.confirmed_by.all()


class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']


class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'assessment', 'question_type', 'content', 'points', 'options']


class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']


class QuestionCreateSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, required=False)

    class Meta:
        model = Question
        fields = ['assessment', 'question_type', 'content', 'points', 'options']

    def create(self, validated_data):
        options_data = validated_data.pop('options', [])
        question = Question.objects.create(**validated_data)
        for option_data in options_data:
            Option.objects.create(question=question, **option_data)
        return question

    def update(self, instance, validated_data):
        # Update the Question fields
        instance.assessment = validated_data.get('assessment', instance.assessment)
        instance.question_type = validated_data.get('question_type', instance.question_type)
        instance.content = validated_data.get('content', instance.content)
        instance.points = validated_data.get('points', instance.points)

        # Handle the nested 'options' field
        options_data = validated_data.get('options', None)
        if options_data is not None:
            # Delete existing options (or update them)
            instance.options.all().delete()

            # Create new options or update existing ones
            for option_data in options_data:
                option_id = option_data.get('id', None)
                if option_id:
                    # Update existing option
                    option = Option.objects.get(id=option_id)
                    option.text = option_data.get('text', option.text)
                    option.is_correct = option_data.get('is_correct', option.is_correct)
                    option.save()
                else:
                    # Create new option
                    Option.objects.create(question=instance, **option_data)

        # Save the updated instance
        instance.save()
        return instance


class SuperAdminAssessmentHistorySerializer(serializers.ModelSerializer):
    company = CompanySerializer()
    assigned_to = serializers.SerializerMethodField()
    courses = serializers.SerializerMethodField()

    class Meta:
        model = Assessment
        fields = [
            "id", "title", "subject", "description", "duration", "created_at", "question_paper_id",
            "company","assigned_to","courses"
        ]

    def get_company(self, obj):
        return obj.company if obj.company else None

    def get_assigned_to(self, obj):
        return [college.college for college in obj.assigned_to.all()]

    def get_courses(self, obj):
        return [course.name for course in obj.courses.all()]




# serializers.py

# class AssessmentConfirmationSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Assessment
#         fields = ['id', 'title', 'company', 'assigned_to', 'confirmed_by']

#     def update(self, instance, validated_data):
#         request = self.context['request']
#         college = request.user.collegeuser.college  # Assumes TPO is logged in

#         if college in instance.assigned_to.all():
#             instance.confirmed_by.add(college)
#             instance.save()
#         else:
#             raise serializers.ValidationError("This assessment was not assigned to your college.")

#         return instance
    
from rest_framework import serializers
from .models import Notification

class NotificationSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    college = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = '__all__'

    def get_user(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}" if obj.user else "System"

    def get_college(self, obj):
        return obj.college.college if obj.college else None  # use college name
