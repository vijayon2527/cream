from django.contrib import admin
from .models import Department,Role,User

admin.site.register(Department),
admin.site.register(Role),
admin.site.register(User)