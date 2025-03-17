from rest_framework.response import Response
import os
from rest_framework import status
from rest_framework import viewsets
from .serializers import StudentRecordSerializer
import csv
from rest_framework.parsers import MultiPartParser
from django.shortcuts import render
import io
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes,action
from rest_framework.permissions import IsAuthenticated
from .models import StudentRecord, College, Course
from rest_framework.views import APIView


class StudentRecordViewSet(viewsets.ModelViewSet):
    serializer_class = StudentRecordSerializer
    queryset = StudentRecord.objects.all()
    parser_classes = [MultiPartParser]
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'college_user'):
            return StudentRecord.objects.filter(college=user.college_user.college)  # ✅ Filter by college
        return StudentRecord.objects.none()

    def get_serializer_context(self):
        return {'request': self.request}

    def perform_create(self, serializer):
        """Ensure the logged-in user's college is assigned to the student record."""
        user = self.request.user
        if hasattr(user, 'college_user'):
            serializer.save(college=user.college_user.college)  
        else:
            return Response({"error": "User does not have an associated college."}, status=400)



class StudentsByCourseView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        """Fetch students assigned to a specific course"""
        try:
            course = Course.objects.get(id=course_id)
            students = StudentRecord.objects.filter(course=course)
            student_data = StudentRecordSerializer(students, many=True).data
            return Response({"course": course.name, "students": student_data}, status=200)
        except Course.DoesNotExist:
            return Response({"error": "Course not found."}, status=404)


class StudentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        college_id = request.query_params.get('college_id')
        if college_id:
            students = StudentRecord.objects.filter(college_id=college_id)
        else:
            students = StudentRecord.objects.all()

        serializer = StudentRecordSerializer(students, many=True)
        return Response(serializer.data)

        

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def bulk_upload_students(request):
    """API endpoint to upload students in bulk using a CSV file."""
    
    # Check if file is provided
    if "file" not in request.FILES:
        return Response({"error": "CSV file is required"}, status=status.HTTP_400_BAD_REQUEST)

    csv_file = request.FILES["file"]

    # Validate file format
    if not csv_file.name.endswith(".csv"):
        return Response({"error": "Invalid file format. Please upload a CSV file."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        data_set = csv_file.read().decode("utf-8")  # Decode CSV file
        io_string = io.StringIO(data_set)
        reader = csv.DictReader(io_string)

        # Validate CSV headers
        required_fields = [
            "regnumber", "first_name", "last_name", "date_of_birth", "gender",
            "qualification", "specialization", "aadhaar", "mobile", "email",
            "college_id", "course_id"
        ]
        
        missing_fields = [field for field in required_fields if field not in reader.fieldnames]
        if missing_fields:
            return Response({"error": f"Missing required columns: {', '.join(missing_fields)}"}, status=status.HTTP_400_BAD_REQUEST)

        students_to_create = []

        # Process each row in the CSV
        for row in reader:
            try:
                college = get_object_or_404(College, id=row["college_id"])
                course = get_object_or_404(Course, id=row["course_id"])

                student = StudentRecord(
                    regnumber=row["regnumber"],
                    first_name=row["first_name"],
                    last_name=row["last_name"],
                    date_of_birth=row["date_of_birth"],
                    gender=row["gender"],
                    qualification=row["qualification"],
                    specialization=row["specialization"],
                    aadhaar=row["aadhaar"],
                    mobile=row["mobile"],
                    email=row["email"],
                    college=college,
                    course=course,
                )
                students_to_create.append(student)
            except Exception as e:
                return Response({"error": f"Invalid data in CSV: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

        # Bulk insert students
        StudentRecord.objects.bulk_create(students_to_create)

        return Response({"message": "Students uploaded successfully!"}, status=status.HTTP_201_CREATED)
    
    except Exception as e:
        return Response({"error": f"Error processing file: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)
