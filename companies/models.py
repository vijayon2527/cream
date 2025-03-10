from django.db import models
from django.utils.translation import gettext_lazy as _

class Company(models.Model):
    company_id = models.CharField(max_length=50, unique=True, null=True, blank=True)
    company_type = models.CharField(max_length=50, null=True, blank=True)
    business = models.CharField(_('business type'), max_length=100, null=True, blank=True)
    name = models.CharField(_('name'), max_length=255)
    website = models.URLField(_('website'), blank=True, null=True)
    contact_email = models.EmailField(_('contact email'), blank=True, null=True)
    contact_phone = models.CharField(_('contact phone'), max_length=15, blank=True, null=True)
    logo = models.ImageField(upload_to='company_logos/%Y/%m/%d/', null=True, blank=True)
    description = models.TextField(_('description'), blank=True)
    established_year = models.PositiveIntegerField(_('established year'), null=True, blank=True)
    industry = models.CharField(_('industry'), max_length=100, blank=True)
    employee_count = models.PositiveIntegerField(_('employee count'), null=True, blank=True)
    address = models.CharField(_('address'), max_length=255, blank=True)
    revenue = models.DecimalField(_('annual revenue'), max_digits=15, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(_('created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)

    class Meta:
        verbose_name = _('company')
        verbose_name_plural = _('companies')

    def __str__(self):
        return self.name

    def get_employees(self):
        return self.employees.select_related('user')