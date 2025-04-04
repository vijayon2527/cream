from django.contrib import admin
from django.urls import path, re_path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
# from instutions.views import CollegeProfile
# from instutions.views import CollegeProfile
urlpatterns = [
    # path('profile/', CollegeProfile.as_view()),
    path('admin/', admin.site.urls),
    path('api/users/', include('users.urls')),
    path('api/courses/', include('courses.urls')),
    path('api/instutions/', include('instutions.urls')),
    path('api/companies/', include('companies.urls')),
    path('api/students/', include('students.urls')),
    path('api/assessments/', include('assessments.urls')),
]
# urlpatterns += [re_path(r'^.*', TemplateView.as_view(template_name='index.html'))]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)