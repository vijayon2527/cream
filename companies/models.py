from django.db import models
from django.db import models, transaction
from ckeditor.fields import RichTextField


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


class Internships(models.Model):
    job_title = models.CharField(max_length=255)
    job_description = RichTextField()
    job_code = models.CharField(max_length=100, unique=True, editable=False)
    qualification = models.CharField(max_length=255)
    skills = models.TextField()
    experience = models.CharField(max_length=100)
    positions = models.PositiveIntegerField()
    salary = models.DecimalField(max_digits=10, decimal_places=2)
    selection_mode = models.CharField(max_length=100)
    job_location = models.CharField(max_length=255)
    last_date = models.DateField()
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="internships",blank=True, null=True)
    applicant_count = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.job_title

    def save(self, *args, **kwargs):
        if not self.job_code:
            prefix = "STR"
            new_number = 1

            try:
                with transaction.atomic():
                    last_internship = (
                        Internships.objects
                        .select_for_update()
                        .filter(job_code__startswith=prefix)
                        .order_by('-job_code')
                        .first()
                    )

                    if last_internship:
                        try:
                            last_number = int(last_internship.job_code.replace(prefix, ""))
                            new_number = last_number + 1
                        except ValueError:
                            new_number = 1

                    self.job_code = f"{prefix}{str(new_number).zfill(3)}"
            except Exception as e:
                raise e

        super().save(*args, **kwargs)

    def __str__(self):
        return self.job_title


class Applicant(models.Model):
    internship = models.ForeignKey('Internships', on_delete=models.CASCADE, related_name='applicants')
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone_number = models.CharField(max_length=15)
    address = models.TextField()
    resume = models.FileField(upload_to='resumes/')
    applied_on = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        is_new = self._state.adding  # True if creating new
        super().save(*args, **kwargs)

        if is_new:
            self.internship.applicant_count = self.internship.applicants.count()
            self.internship.save(update_fields=['applicant_count'])
            

    def delete(self, *args, **kwargs):
        internship = self.internship
        super().delete(*args, **kwargs)
        internship.applicant_count = internship.applicants.count()
        internship.save(update_fields=['applicant_count'])

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Application(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('selected', 'Selected'),
        ('rejected', 'Rejected'),
    ]

    internships = models.ForeignKey("Internships", on_delete=models.CASCADE, related_name="application")
    applicant = models.ForeignKey("Applicant", on_delete=models.CASCADE, related_name="application")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')

    def __str__(self):
        return f"{self.applicant} - {self.internships} ({self.status})"
