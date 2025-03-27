from rest_framework import serializers
from .models import Question, Option,Category
from rest_framework import serializers
from .models import Assessment
from companies.models import *
from instutions.models import *
class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.PrimaryKeyRelatedField(many=True, read_only=True)
    parent_name = serializers.CharField(source="parent.name", read_only=True)  # ✅ Fetch Parent Name

    class Meta:
        model = Category
        fields = ["id", "name", "description", "parent", "parent_name", "subcategories"]


from rest_framework import serializers
from .models import Assessment, Category, User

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
        fields = "__all__"

class CollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = "__all__"

class AssessmentSerializer(serializers.ModelSerializer):
    # Foreign keys accept only IDs in POST/PUT but return nested objects in GET
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), write_only=True)
    company = serializers.PrimaryKeyRelatedField(queryset=Company.objects.all(), write_only=True)
    created_by = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), write_only=True)
    assigned_to = serializers.PrimaryKeyRelatedField(queryset=College.objects.all(), allow_null=True, write_only=True)

    category_detail = CategorySerializer(source="category", read_only=True)
    company_detail = CompanySerializer(source="company", read_only=True)
    created_by_detail = UserSerializer(source="created_by", read_only=True)
    assigned_to_detail = CollegeSerializer(source="assigned_to", read_only=True)

    class Meta:
        model = Assessment
        fields = [
            "id", "title", "description", "category", "category_detail",
            "company", "company_detail", "created_by", "created_by_detail",
            "assigned_to", "assigned_to_detail", "is_active", "is_timed",
            "duration", "created_at", "updated_at"
        ]
        read_only_fields = ["company", "created_by", "company_detail", "created_by_detail"]

    def to_representation(self, instance):
        """Customize GET response to show nested objects instead of IDs."""
        data = super().to_representation(instance)

        # Override default behavior to return nested objects in GET
        data["category"] = data.pop("category_detail")
        data["company"] = data.pop("company_detail")
        data["created_by"] = data.pop("created_by_detail")
        data["assigned_to"] = data.pop("assigned_to_detail") if instance.assigned_to else None

        return data

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']

class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'assessment', 'question_type', 'content', 'points', 'options']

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