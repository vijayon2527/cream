from django.contrib import admin
from .models import *

admin.site.register(User)
admin.site.register(College)
admin.site.register(CollegeUser)
admin.site.register(Company)
admin.site.register(CompanyUser)
admin.site.register(PlatformUser)