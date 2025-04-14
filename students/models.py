from django.db import models
from users.models import User
from instutions.models import College
from courses.models import Course
from django.utils.translation import gettext_lazy as _


# class Student(models.Model):
#     user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student', null=True, blank=True)
#     college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='students')
#     student_id_number = models.CharField(_('student ID'), max_length=20, unique=True)
#     college_id_number = models.CharField(_('college ID'), max_length=20, unique=True)
#     qualification = models.CharField(_('qualification'), max_length=100, null=True, blank=True)
#     specialization = models.CharField(_('specialization'), max_length=100, null=True, blank=True)
#     aadhar_card_number = models.CharField(_('Aadhar card number'), max_length=14, null=True, blank=True)
#     course = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True, blank=True)
#     created_at = models.DateTimeField(_('created at'), auto_now_add=True,blank=True,null=True)
#     updated_at = models.DateTimeField(_('updated at'), auto_now=True,null=True,blank=True)

    
#     def get_college_details(self):
        # return self.college
    


class StudentRecord(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student', null=True, blank=True)
    regnumber = models.CharField(max_length=20, unique=True, blank=True, null=True)
    first_name = models.CharField(max_length=40, blank=True, null=True)
    last_name = models.CharField(max_length=40, null=True, blank=True)
    date_of_birth = models.CharField(max_length=20, null=True, blank=True)
    gender = models.CharField(max_length=10, blank=True, null=True)
    qualification = models.CharField(max_length=20, null=True, blank=True)
    specialization = models.CharField(max_length=10, blank=True, null=True)
    aadhar = models.CharField(max_length=15, unique=True, blank=True, null=True)
    mobile = models.CharField(max_length=15, unique=True, blank=True, null=True)
    email = models.EmailField(max_length=60, unique=True, blank=True, null=True)
    collegeid=models.CharField(max_length=50, blank=True, null=True)
    courseid=models.CharField(max_length=50, blank=True, null=True)
    # FIXED related_name CONFLICT
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name="student_records", null=True, blank=True)  
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="student_records", null=True, blank=True)  
    
    date = models.DateField(auto_now_add=True, blank=True, null=True)

    
    class Meta:
        verbose_name = _('studentRecord')
        verbose_name_plural = _('studentsRecord')


    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.regnumber})"

    def save(self, *args, **kwargs):
        self.user.user_type = User.UserType.STUDENT
        self.user.save(update_fields=['user_type'])
        super().save(*args, **kwargs)
