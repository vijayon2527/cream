from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin, Permission

class Department(models.Model):
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name

class Role(models.Model):
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True, null=True)
    department = models.ForeignKey(
        Department, related_name="roles", on_delete=models.CASCADE
    )
    permissions = models.ManyToManyField(Permission, blank=True, related_name='roles')

    def __str__(self):
        return f"{self.name} ({self.department.name})"
    
    # class Meta:
    #     permissions = [
    #     ]

class UserManager(BaseUserManager):
    def _create_user(self, email, mobile, password=None, **extra_fields):
        email = self.normalize_email(email)
        user = self.model(email=email, mobile=mobile, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email=None, mobile=None, password=None, **extra_fields):
        return self._create_user(email, mobile, password, **extra_fields)

    def create_superuser(self, email=None, mobile=None, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self._create_user(email, mobile, password, **extra_fields)
    
class User(AbstractBaseUser, PermissionsMixin):

    INDIA = 'India'

    COUNTRY_CHOICES = (
        (INDIA, INDIA),
    )

    ANDHRA_PRASESH = 'Andhra Pradesh'
    ARUNACHAL_PRADESH = 'Arunachal Pradesh'
    ASSAM = 'Assam'
    BIHAR = 'Bihar'
    CHHATTISGARH = 'Chhattisgarh'
    GOA = 'Goa'
    GUJARAT = 'Gujarat'
    HARYANA = 'Haryana'
    HIMACHAL_PRADESH = 'Himachal Pradesh'
    JAMMU_AND_KASMIR = 'Jammu and Kashmir'
    JHARKHAND = 'Jharkhand'
    KARNATAKA = 'Karnataka'
    KERALA = 'Kerala'
    MADHYA_PRADESH = 'Madhya Pradesh'
    MAHARASHTRA = 'Maharashtra'
    MANIPUR = 'Manipur'
    MEGHALAYA = 'Meghalaya'
    MIZORAM = 'Mizoram'
    NAGALAND = 'Nagaland'
    ODISHA = 'Odisha'
    PUNJAB = 'Punjab'
    RAJASTHAN = 'Rajasthan'
    SIKKIM = 'Sikkim'
    TAMIL_NADU = 'Tamil Nadu'
    TELANGANA = 'Telangana'
    TRIPURA = 'Tripura'
    UTTAR_PRADESH = 'Uttar Pradesh'
    UTTARAKAND = 'Uttarakhand'
    WEST_BENGAL = 'West Bengal'
    ANDAMAN_AND_NICOBAR_ISLANDS = 'Andaman and Nicobar Islands'
    CHANDIGARH = 'Chandigarh'
    DADRA_AND_NAGAR_HAVELI = 'Dadra and Nagar Haveli'
    DAMAN_AND_DIU = 'Daman and Diu'
    LAKSHADWEEP = 'Lakshadweep'
    NATIONAL_CAPITAL_TERRITORY_OF_DELHI = 'National Capital Territory of Delhi'
    PUDUCHERRY = 'Puducherry'

    STATE_CHOICES = (
        (ANDHRA_PRASESH, ANDHRA_PRASESH),
        (ARUNACHAL_PRADESH, ARUNACHAL_PRADESH),
        (ASSAM, ASSAM),
        (BIHAR, BIHAR),
        (CHHATTISGARH, CHHATTISGARH),
        (GOA, GOA),
        (GUJARAT, GUJARAT),
        (HARYANA, HARYANA),
        (HIMACHAL_PRADESH, HIMACHAL_PRADESH),
        (JAMMU_AND_KASMIR, JAMMU_AND_KASMIR),
        (JHARKHAND, JHARKHAND),
        (KARNATAKA, KARNATAKA),
        (KERALA, KERALA),
        (MADHYA_PRADESH, MADHYA_PRADESH),
        (MAHARASHTRA, MAHARASHTRA),
        (MANIPUR, MANIPUR),
        (MEGHALAYA, MEGHALAYA),
        (MIZORAM, MIZORAM),
        (NAGALAND, NAGALAND),
        (ODISHA, ODISHA),
        (PUNJAB, PUNJAB),
        (RAJASTHAN, RAJASTHAN),
        (SIKKIM, SIKKIM),
        (TAMIL_NADU, TAMIL_NADU),
        (TELANGANA, TELANGANA),
        (TRIPURA, TRIPURA),
        (UTTAR_PRADESH, UTTAR_PRADESH),
        (UTTARAKAND, UTTARAKAND),
        (WEST_BENGAL, WEST_BENGAL),
        (ANDAMAN_AND_NICOBAR_ISLANDS, ANDAMAN_AND_NICOBAR_ISLANDS),
        (CHANDIGARH, CHANDIGARH),
        (DADRA_AND_NAGAR_HAVELI, DADRA_AND_NAGAR_HAVELI),
        (DAMAN_AND_DIU, DAMAN_AND_DIU),
        (LAKSHADWEEP, LAKSHADWEEP),
        (NATIONAL_CAPITAL_TERRITORY_OF_DELHI, NATIONAL_CAPITAL_TERRITORY_OF_DELHI),
        (PUDUCHERRY, PUDUCHERRY)
    )
    email = models.EmailField(
        'email address', 
        unique=True, 
        null=True, 
        blank=True
    )
    first_name = models.CharField(
        max_length=255, 
        null=True, 
        blank=True
    )
    last_name = models.CharField(
        max_length=255, 
        null=True, 
        blank=True
    )
    mobile = models.CharField(
        'mobile number', 
        max_length=10, 
        unique=True, 
        null=True, 
        blank=True, 
    )
    profile_pic = models.ImageField(
        upload_to="user_profile_pics/%Y/%m/%d", 
        null=True, 
        blank=True
    )
    department = models.ForeignKey(
        Department, related_name="users", 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True
    )
    role = models.ForeignKey(
        Role, related_name="users", 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True
    )
    date_of_birth = models.DateField(
        null=True,
        blank=True,
        verbose_name="Date of Birth",
    )
    address_line_1 = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        verbose_name="Address Line 1",
    )
    address_line_2 = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        verbose_name="Address Line 2",
    )
    city = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        verbose_name="City",
    )
    state = models.CharField(
        max_length=50,
        choices=STATE_CHOICES,
        default=KARNATAKA,
        null=True,
        blank=True,
        verbose_name="State",
    )
    country = models.CharField(
        max_length=100,
        choices=COUNTRY_CHOICES,
        default=INDIA,
        blank=True,
        null=True,
        verbose_name="Country"
    )
    postal_code = models.PositiveIntegerField(
        null=True,
        blank=True,
        verbose_name="Postal Code",
    )
    is_active = models.BooleanField(
        'active', 
        default=True
    )
    is_staff = models.BooleanField(
        'staff status', 
        default=False
    )
    date_joined = models.DateTimeField(
        'date joined', 
        auto_now_add=True
    )
    email_verified = models.BooleanField(
        default=False
    )
    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    def __str__(self):
        return self.email

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def get_short_name(self):
        return self.first_name

    def has_perm(self, perm, obj=None):
        return self.role.permissions.filter(codename=perm).exists()

    def has_module_perms(self, app_label):
        return True
    