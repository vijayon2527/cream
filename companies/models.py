from django.db import models

from django.db import models

class Company(models.Model):
    company = models.CharField(max_length=255,null=True, blank=True)
    companyid = models.CharField(max_length=50, unique=True, null=True, blank=True)
    company_type = models.CharField(max_length=100, blank=True, null=True)
    business = models.CharField(max_length=255, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    recruiter = models.CharField(max_length=255, blank=True, null=True)
    mobile = models.CharField(max_length=15, blank=True, null=True)
    recruiter_email = models.EmailField(blank=True, null=True)
    date = models.DateField(auto_created=True, blank=True, null=True)
    logo = models.ImageField(upload_to="logos/", blank=True, null=True)
    description = models.TextField(blank=True, null=True)  


    def __str__(self):
        return self.company

    def get_employees(self):
        return self.employees.select_related('user')