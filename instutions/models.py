from django.db import models
from courses.models import Course

class College(models.Model):
    courses = models.ManyToManyField(Course, related_name="colleges")
    id = models.AutoField(primary_key=True)
    college = models.CharField(max_length=90)
    collegeid = models.CharField(max_length=20, unique=True)
    collegetype = models.CharField(max_length=20)
    affiliation = models.CharField(max_length=60)
    university = models.CharField(max_length=60)
    startedin = models.IntegerField(blank=True, null=True)  # Optional field
    logo = models.ImageField(upload_to='college_logos/', blank=True, null=True)  # Image field
    brief = models.TextField()
    head = models.CharField(max_length=60)
    address = models.CharField(max_length=255)  # Increased length for detailed addresses
    city = models.CharField(max_length=60)
    district = models.CharField(max_length=60)
    state = models.CharField(max_length=60)
    phone = models.CharField(max_length=15)  # Consider adding regex validation
    spocemail = models.EmailField(max_length=60)
    date = models.DateField(auto_now_add=True)

    def __str__(self):
        return self.college