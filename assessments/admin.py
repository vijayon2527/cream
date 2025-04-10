from django.contrib import admin
from .models import *
# Register your models here.

admin.site.register(Assessment)
admin.site.register(Category)
admin.site.register(Question)
admin.site.register(Option)
admin.site.register(Notification)