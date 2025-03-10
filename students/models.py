from django.db import models
from users .models import User
from instutions .models import College
from courses .models import Course
from django.utils.translation import gettext_lazy as _

class Student(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='student')
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='students')
    student_id_number = models.CharField(_('student ID'), max_length=20, unique=True)
    college_id_number = models.CharField(_('college ID'), max_length=20, unique=True)
    qualification = models.CharField(_('qualification'), max_length=100, null=True, blank=True)
    specialization = models.CharField(_('specialization'), max_length=100, null=True, blank=True)
    aadhar_card_number = models.CharField(_('Aadhar card number'), max_length=14, null=True, blank=True)
    course = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(_('created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)

    class Meta:
        verbose_name = _('student')
        verbose_name_plural = _('students')

    def __str__(self):
        return f"{self.user} - {self.college}"

    def save(self, *args, **kwargs):
        self.user.user_type = User.UserType.STUDENT
        self.user.save(update_fields=['user_type'])
        super().save(*args, **kwargs)

    def get_college_details(self):
        return self.college