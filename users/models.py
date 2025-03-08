from django.db import models
from django.utils.translation import gettext_lazy as _
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

class UserManager(BaseUserManager):
    def _create_user(self, email, password=None, mobile=None, **extra_fields):
        email = self.normalize_email(email) if email else None
        if not email:  # Only email is required now
            raise ValueError(_('Email must be provided'))
        user = self.model(email=email, mobile=mobile, **extra_fields)
        if password:
            user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, mobile=None, **extra_fields):
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        return self._create_user(email, password, mobile, **extra_fields)

    def create_superuser(self, email, password=None, mobile=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        if extra_fields.get('is_staff') is not True:
            raise ValueError(_('Superuser must have is_staff=True'))
        if extra_fields.get('is_superuser') is not True:
            raise ValueError(_('Superuser must have is_superuser=True'))
        return self._create_user(email, password, mobile, **extra_fields)

    def get_with_profile(self, **kwargs):
        return self.select_related('company_user', 'college_user', 'platform_user', 'student').get(**kwargs)

    def filter_with_profiles(self, **kwargs):
        return self.select_related('company_user', 'college_user', 'platform_user', 'student').filter(**kwargs)


class User(AbstractBaseUser, PermissionsMixin):
    class UserType(models.TextChoices):
        COMPANY = 'COMPANY', _('Company')
        COLLEGE = 'COLLEGE', _('College')
        PLATFORM = 'PLATFORM', _('Platform')
        STUDENT = 'STUDENT', _('Student')
        GENERIC = 'GENERIC', _('Generic')

    class Gender(models.TextChoices):
        MALE = 'MALE', _('Male')
        FEMALE = 'FEMALE', _('Female')
        OTHER = 'OTHER', _('Other')
        PNS = 'PNS', _('Prefer not to say')

    user_type = models.CharField(max_length=20, choices=UserType.choices, default=UserType.GENERIC)
    email = models.EmailField(_('email address'), unique=True, null=True, blank=True)
    mobile = models.CharField(_('mobile number'), max_length=15, unique=True, null=True, blank=True)
    first_name = models.CharField(_('first name'), max_length=255, null=True, blank=True)
    last_name = models.CharField(_('last name'), max_length=255, null=True, blank=True)
    gender = models.CharField(max_length=6, choices=Gender.choices, null=True, blank=True, default=None)
    profile_pic = models.ImageField(upload_to='user_profile_pics/%Y/%m/%d/', null=True, blank=True)
    date_of_birth = models.DateField(_('date of birth'), null=True, blank=True)
    address_line_1 = models.CharField(_('address line 1'), max_length=255, null=True, blank=True)
    address_line_2 = models.CharField(_('address line 2'), max_length=255, null=True, blank=True)
    city = models.CharField(_('city'), max_length=255, null=True, blank=True)
    state = models.CharField(_('state'), max_length=50, null=True, blank=True)
    country = models.CharField(_('country'), max_length=100, null=True, blank=True)
    postal_code = models.CharField(_('postal code'), max_length=20, null=True, blank=True)
    is_active = models.BooleanField(_('active'), default=True)
    is_staff = models.BooleanField(_('staff status'), default=False)
    date_joined = models.DateTimeField(_('date joined'), auto_now_add=True)
    email_verified = models.BooleanField(_('email verified'), default=False)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = _('user')
        verbose_name_plural = _('users')

    def __str__(self):
        return self.email or self.mobile or f"User {self.id}"

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.__str__()

    def get_short_name(self):
        return self.first_name or self.__str__()

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.user_type == self.UserType.COMPANY and not hasattr(self, 'company_user'):
            raise ValidationError(_('Users with type COMPANY must have a CompanyUser profile'))
        elif self.user_type == self.UserType.COLLEGE and not hasattr(self, 'college_user'):
            raise ValidationError(_('Users with type COLLEGE must have a CollegeUser profile'))
        elif self.user_type == self.UserType.PLATFORM and not hasattr(self, 'platform_user'):
            raise ValidationError(_('Users with type PLATFORM must have a PlatformUser profile'))
        elif self.user_type == self.UserType.STUDENT and not hasattr(self, 'student'):
            raise ValidationError(_('Users with type STUDENT must have a Student profile'))
        elif self.user_type == self.UserType.GENERIC:
            if any([hasattr(self, 'company_user'), hasattr(self, 'college_user'),
                    hasattr(self, 'platform_user'), hasattr(self, 'student')]):
                raise ValidationError(_('Generic users cannot have any profile'))

    def get_profile(self):
        if self.user_type == self.UserType.COMPANY:
            return getattr(self, 'company_user', None)
        elif self.user_type == self.UserType.COLLEGE:
            return getattr(self, 'college_user', None)
        elif self.user_type == self.UserType.PLATFORM:
            return getattr(self, 'platform_user', None)
        elif self.user_type == self.UserType.STUDENT:
            return getattr(self, 'student', None)
        return None

    def get_role(self):
        profile = self.get_profile()
        return profile.role if profile and hasattr(profile, 'role') else None

    def get_company_or_college(self):
        profile = self.get_profile()
        if self.user_type == self.UserType.COMPANY and profile:
            return profile.company
        elif self.user_type in (self.UserType.COLLEGE, self.UserType.STUDENT) and profile:
            return profile.college
        return None
    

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


class College(models.Model):
    name = models.CharField(_('name'), max_length=255)
    website = models.URLField(_('website'), blank=True, null=True)
    contact_email = models.EmailField(_('contact email'), blank=True, null=True)
    contact_phone = models.CharField(_('contact phone'), max_length=15, blank=True, null=True)
    logo = models.ImageField(upload_to='college_logos/%Y/%m/%d/', null=True, blank=True)
    courses = models.ManyToManyField('Course', related_name='colleges')
    description = models.TextField(_('description'), blank=True)
    established_year = models.PositiveIntegerField(_('established year'), null=True, blank=True)
    accreditation = models.CharField(_('accreditation'), max_length=100, blank=True)
    total_students = models.PositiveIntegerField(_('total students'), null=True, blank=True)
    faculty_count = models.PositiveIntegerField(_('faculty count'), null=True, blank=True)
    main_campus_address = models.CharField(_('main campus address'), max_length=255, blank=True)
    created_at = models.DateTimeField(_('created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)

    class Meta:
        verbose_name = _('college')
        verbose_name_plural = _('colleges')

    def __str__(self):
        return self.name
    
    def get_staff(self):
        return self.staff.select_related('user')

    def get_students(self):
        return self.students.select_related('user')

    def get_courses(self):
        return self.courses.all()


class Course(models.Model):
    name = models.CharField(_('Name'), max_length=100)
    code = models.CharField(_('Code'), max_length=20, unique=True)
    description = models.TextField(_('Description'), blank=True)
    created_at = models.DateField(_('Created At'), auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.code})"


class CompanyUser(models.Model):
    class Role(models.TextChoices):
        COMPANY_ADMIN = 'COMPANY_ADMIN', _('Company Admin')
        HR_MANAGER = 'HR_MANAGER', _('HR Manager')
        TEAM_LEAD = 'TEAM_LEAD', _('Team Lead')
        FINANCE_MANAGER = 'FINANCE_MANAGER', _('Finance Manager')
        SALES_MANAGER = 'SALES_MANAGER', _('Sales Manager')
        RECRUITER = 'RECRUITER', _('Recruiter')
        ENGINEERING_MANAGER = 'ENGINEERING_MANAGER', _('Engineering Manager')

    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='company_user')
    company = models.ForeignKey(Company, on_delete=models.SET_NULL, null=True, blank=True, related_name='employees')
    role = models.CharField(max_length=30, choices=Role.choices, default=Role.COMPANY_ADMIN)
    department = models.CharField(_('department'), max_length=100, blank=True)
    employee_id = models.CharField(_('employee ID'), max_length=50, unique=True, blank=True)
    hire_date = models.DateField(_('hire date'), null=True, blank=True)
    job_title = models.CharField(_('job title'), max_length=100, blank=True)

    class Meta:
        verbose_name = _('company user')
        verbose_name_plural = _('company users')

    def __str__(self):
        return f"{self.user} - {self.role}"

    def save(self, *args, **kwargs):
        self.user.user_type = User.UserType.COMPANY
        self.user.save(update_fields=['user_type'])
        super().save(*args, **kwargs)

    def get_company_details(self):
        return self.company if self.company else None


class CollegeUser(models.Model):
    class Role(models.TextChoices):
        COLLEGE_ADMIN = 'COLLEGE_ADMIN', _('College Admin')
        DEAN = 'DEAN', _('Dean')
        HOD = 'HOD', _('Head of Department')
        PROFESSOR = 'PROFESSOR', _('Professor')
        LECTURER = 'LECTURER', _('Lecturer')
        STUDENT_COUNCIL = 'STUDENT_COUNCIL', _('Student Council')
        PLACEMENT_OFFICER = 'PLACEMENT_OFFICER', _('Placement Officer')

    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='college_user')
    college = models.ForeignKey(College, on_delete=models.SET_NULL, null=True, blank=True, related_name='staff')
    role = models.CharField(max_length=30, choices=Role.choices, default=Role.COLLEGE_ADMIN)
    hire_date = models.DateField(_('hire date'), null=True, blank=True)
    qualifications = models.TextField(_('qualifications'), blank=True)

    class Meta:
        verbose_name = _('college user')
        verbose_name_plural = _('college users')

    def __str__(self):
        return f"{self.user} - {self.role}"

    def save(self, *args, **kwargs):
        self.user.user_type = User.UserType.COLLEGE
        self.user.save(update_fields=['user_type'])
        super().save(*args, **kwargs)

    def get_college_details(self):
        return self.college if self.college else None


class PlatformUser(models.Model):
    class Role(models.TextChoices):
        SUPER_ADMIN = 'SUPER_ADMIN', _('Super Admin')
        CONTENT_MANAGER = 'CONTENT_MANAGER', _('Content Manager')
        CUSTOMER_SUPPORT = 'CUSTOMER_SUPPORT', _('Customer Support')
        MARKETING_SPECIALIST = 'MARKETING_SPECIALIST', _('Marketing Specialist')
        SALES_REPRESENTATIVE = 'SALES_REPRESENTATIVE', _('Sales Representative')
        TECHNICAL_SUPPORT = 'TECHNICAL_SUPPORT', _('Technical Support')

    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='platform_user')
    role = models.CharField(max_length=30, choices=Role.choices, default=Role.SUPER_ADMIN)

    class Meta:
        verbose_name = _('platform user')
        verbose_name_plural = _('platform users')

    def __str__(self):
        return f"{self.user} - {self.role}"

    def save(self, *args, **kwargs):
        self.user.user_type = User.UserType.PLATFORM
        self.user.save(update_fields=['user_type'])
        super().save(*args, **kwargs)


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