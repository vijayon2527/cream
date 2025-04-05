from django.db import models

class Course(models.Model):
    name = models.CharField(max_length=225)
    code = models.CharField(max_length=20, unique=True)
    highlights = models.TextField()
    date = models.DateField(auto_created=True,blank=True, null=True)
    

    def __str__(self):
        return self.name
