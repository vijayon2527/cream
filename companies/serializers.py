from rest_framework import serializers
from .models import Company,Internships,Applicant,Application
from users.models import CompanyUser

class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = '__all__'




class InternshipSerializer(serializers.ModelSerializer):
    company_detail = CompanySerializer(source="company", read_only=True)

    class Meta:
        model = Internships
        fields = [
            'id', 'job_title', 'job_description', 'job_code', 'qualification', 'skills',
            'experience', 'positions', 'salary', 'selection_mode', 'job_location',
            'last_date', 'company', 'company_detail', 'applicant_count'
        ]
    def get_company(self, obj):
        return obj.company if obj.company else None


    def create(self, validated_data):
            user = self.context['request'].user

            try:
                company_user = CompanyUser.objects.get(user=user)
                validated_data['company'] = company_user.company
            except CompanyUser.DoesNotExist:
                raise serializers.ValidationError("User is not associated with any company.")

            return super().create(validated_data)


class ApplicantSerializer(serializers.ModelSerializer):
    internship_name = serializers.CharField(source='internship.job_title', read_only=True)
    class Meta:
        model = Applicant
        fields = '__all__'
        extra_fields = ['internship_name']  # add computed field

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['internship_name'] = instance.internship.job_title
        return representation

    def validate(self, data):
        internship = data.get('internship')
        email = data.get('email')
        phone_number = data.get('phone_number')

        if Applicant.objects.filter(internship=internship, email=email).exists():
            raise serializers.ValidationError("You have already applied with this email for this internship.")
        if Applicant.objects.filter(internship=internship, phone_number=phone_number).exists():
            raise serializers.ValidationError("You have already applied with this phone number for this internship.")
        return data


class ApplicationSerializer(serializers.ModelSerializer):
    applicant = ApplicantSerializer(read_only=True)
    applicant_id = serializers.PrimaryKeyRelatedField(
        queryset=Applicant.objects.all(), source='applicant', write_only=True
    )
    internships_id = serializers.PrimaryKeyRelatedField(
        queryset=Internships.objects.all(), source='internships', write_only=True
    )

    class Meta:
        model = Application
        fields = ['id', 'applicant', 'applicant_id', 'internships_id', 'internships', 'status']
