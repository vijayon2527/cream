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


# from rest_framework import serializers
# import csv
# import io
# from .models import StudentRecord, Course
# from django.db import transaction
    
# class StudentCSVUploadSerializer(serializers.Serializer):
#     file = serializers.FileField()
    

#     def validate_file(self, file):
#         """Ensure the uploaded file is a CSV."""
#         if not file.name.endswith('.csv'):
#             raise serializers.ValidationError("Only CSV files are allowed.")
#         return file

#     #     return {"message": f"{len(students)} students uploaded successfully!"}
#     def create(self, validated_data):
#         """Read CSV file and create student records efficiently."""
#         file = validated_data['file']
#         decoded_file = file.read().decode('utf-8')
#         reader = csv.DictReader(io.StringIO(decoded_file))

#         students = []
#         errors = []
#         for row in reader:
#             try:

#                 regnumber = row.get("regnumber")
#                 first_name = row.get("firstname")
#                 courseid = row.get("courseid")

#                 if not regnumber or not first_name or not courseid:
#                     raise ValueError("Missing required fields.")

#                 students.append(StudentRecord(
#                     regnumber=regnumber,
#                     first_name=first_name,
#                     last_name=row.get("lastname"),
#                     date_of_birth=row.get("birthdate"),
#                     gender=row.get("gender"),
#                     aadhar=row.get("aadhar"),
#                     mobile=row.get("mobile"),
#                     email=row.get("email"),
#                     collegeid=row.get("collegeid"),
#                     courseid=courseid,
#                     date=row.get("date"),
#                 ))
#             except Exception as e:

#                 errors.append({"row": row, "error": str(e)})

#         if errors:
#             raise serializers.ValidationError({"errors": errors})

#         with transaction.atomic():
#             StudentRecord.objects.bulk_create(students)

#         return {"message": f"{len(students)} students uploaded successfully!"}



from rest_framework import serializers
import csv
import io
from .models import StudentRecord, Course, College
from django.db import transaction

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
