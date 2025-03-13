from rest_framework.response import Response
from rest_framework import status
from rest_framework import viewsets
from .models import StudentRecord
from .serializers import StudentRecordSerializer
from courses.models import Course
from users.models import CollegeUser
import csv
from rest_framework.parsers import MultiPartParser
from django.contrib import messages
from django.shortcuts import render


class StudentRecordViewSet(viewsets.ModelViewSet):
    serializer_class = StudentRecordSerializer
    queryset = StudentRecord.objects.all()  # Required for DRF router
    parser_classes = [MultiPartParser]
    def get_queryset(self):
        user = self.request.user
        college = user.get_company_or_college()
        if hasattr(user, 'college_user'):
            return StudentRecord.objects.filter(college=college)
        return StudentRecord.objects.none()

    def get_serializer_context(self):
        """Pass the request context to the serializer"""
        return {'request': self.request}
    
    def perform_create(self, serializer):
        """Override instance creation to automatically set the logged-in user's college."""
        user = self.request.user
        college = user.get_company_or_college()
        if hasattr(user, 'college_user'):  # Ensure the user has a college
            serializer.save(college=college)  # Assign college before saving
        else:
            return Response({"error": "User does not have an associated college."}, status=status.HTTP_400_BAD_REQUEST)
        

class BulkUploadStudents(viewsets.ModelViewSet):
       parser_classes = [MultiPartParser] 
       def bulk_upload_students(request):
            if request.method == "POST" and request.FILES.get("file"):
                csv_file = request.FILES["file"]

                # ✅ 1. Validate file extension
                if not csv_file.name.endswith('.csv'):
                    messages.error(request, "This is not a valid CSV file.")
                    return render(request, "upload.html")

                try:
                    # ✅ 2. Read CSV while maintaining column order
                    decoded_file = csv_file.read().decode("utf-8").splitlines()
                    reader = csv.reader(decoded_file)
                    header = next(reader)  # Get header row

                    # Expected column order: ["name", "email", "course_name"]
                    expected_columns = ["name", "email", "course_name"]
                    if header != expected_columns:
                        messages.error(request, f"Invalid CSV format. Expected columns: {expected_columns}")
                        return render(request, "upload.html")

                    # ✅ 3. Get the logged-in user's college
                    user = request.user
                    user_college = user.get_company_or_college() if hasattr(user, 'college_user') else None

                    if not user_college:
                        messages.error(request, "You do not have an associated college.")
                        return render(request, "upload.html")

                    # ✅ 4. Process and validate rows
                    students_to_create = []
                    for row in reader:
                        try:
                            name, email, course_name = row  # Read columns in order

                            # ✅ 5. Ensure course exists in the logged-in user's college
                            course = Course.objects.filter(name=course_name, college=user_college).first()

                            if not course:
                                messages.error(request, f"Course '{course_name}' is not available in your college.")
                                continue  # Skip this record

                            # ✅ 6. Append valid records for bulk insert
                            students_to_create.append(StudentRecord(
                                course=course,
                                college=user_college  # Assign college automatically
                            ))

                        except Exception as e:
                            messages.error(request, f"Error processing row {row}: {e}")

                    # ✅ 7. Bulk insert valid student records
                    if students_to_create:
                        StudentRecord.objects.bulk_create(students_to_create)
                        messages.success(request, "Bulk upload successful!")

                except Exception as e:
                    messages.error(request, f"Error reading file: {e}")

            return render(request, "upload.html")
        