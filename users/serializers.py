from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail

from .models import *
from django.contrib.auth import authenticate



class AGPTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        """
        Customize the token to include the user's role based on user_type.
        """
        token = super().get_token(user)

        # Determine role based on user_type
        role = None
        if user.user_type == user.UserType.COMPANY and hasattr(user, 'company_user'):
            role = user.company_user.role
        elif user.user_type == user.UserType.COLLEGE and hasattr(user, 'college_user'):
            role = user.college_user.role
        elif user.user_type == user.UserType.PLATFORM and hasattr(user, 'platform_user'):
            role = user.platform_user.role
        # STUDENT and GENERIC have no role, so role remains None

        token['role'] = role
        return token

    def validate(self, attrs):
        """
        Validate credentials and return the user's role in the response.
        """
        data = super().validate(attrs)

        # Authenticate user
        user = authenticate(email=attrs.get('email'), password=attrs.get('password'))
        if not user:
            raise AuthenticationFailed('Invalid credentials')

        # Determine role based on user_type
        role = None
        if user.user_type == user.UserType.COMPANY and hasattr(user, 'company_user'):
            role = user.company_user.role
        elif user.user_type == user.UserType.COLLEGE and hasattr(user, 'college_user'):
            role = user.college_user.role
        elif user.user_type == user.UserType.PLATFORM and hasattr(user, 'platform_user'):
            role = user.platform_user.role
        # STUDENT and GENERIC have no role, so role remains None

        data['role'] = role
        return data

class AGPTokenRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        """
        Validate the refresh token and return a new access token with the user's role.
        """
        data = super().validate(attrs)
        refresh_token = RefreshToken(attrs['refresh'])

        # Extract user_id from the token payload
        user_id = refresh_token['user_id']

        try:
            # Fetch the user
            user = User.objects.get(id=user_id)

            # Determine role based on user_type
            role = None
            if user.user_type == user.UserType.COMPANY and hasattr(user, 'company_user'):
                role = user.company_user.role
            elif user.user_type == user.UserType.COLLEGE and hasattr(user, 'college_user'):
                role = user.college_user.role
            elif user.user_type == user.UserType.PLATFORM and hasattr(user, 'platform_user'):
                role = user.platform_user.role
            # STUDENT and GENERIC have no role, so role remains None

            # Attach role to the new access token
            access_token = refresh_token.access_token
            access_token['role'] = role

            # Update response data
            data['access'] = str(access_token)
            data['role'] = role

        except User.DoesNotExist:
            raise AuthenticationFailed("Invalid user associated with the token.")

        return data


class UserRegisterSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=255)
    last_name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    user_type = serializers.ChoiceField(choices=User.UserType.choices)
    college = serializers.PrimaryKeyRelatedField(queryset=College.objects.all(), required=False, allow_null=True)
    role = serializers.ChoiceField(choices=CollegeUser.Role.choices, required=False, allow_null=True)

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'password', 'confirm_password', 'user_type', 'college', 'role']


    def validate(self, data):
            """Validate password match and required fields for College Users."""
            if data['password'] != data['confirm_password']:
                raise serializers.ValidationError({"confirm_password": "Passwords do not match."})

            # Validate college and role only if user_type is 'COLLEGE'
            if data.get('user_type') == User.UserType.COLLEGE:
                if not data.get('college'):
                    raise serializers.ValidationError({"college": "College selection is required for College users."})
                if not data.get('role'):
                    raise serializers.ValidationError({"role": "Role selection is required for College users."})

            return data

    def validate_email(self, value):
        """Check if email already exists."""
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    # def validate_password(self, value):
    #     """Validate password complexity."""
    #     if len(value) < 6:
    #         raise serializers.ValidationError("Password length should be at least 6 characters.")
    #     if not any(char.isdigit() for char in value):
    #         raise serializers.ValidationError("Password must include at least one number.")
    #     if not any(char.isupper() for char in value):
    #         raise serializers.ValidationError("Password must include at least one uppercase letter.")
    #     if not any(char.islower() for char in value):
    #         raise serializers.ValidationError("Password must include at least one lowercase letter.")
    #     if not any(char in "!@#$%^&*()-_=+<>?" for char in value):
    #         raise serializers.ValidationError("Password must include at least one special character.")
    #     return value

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            password=validated_data['password'],
            user_type=validated_data['user_type']
        )

        if user.user_type == User.UserType.COLLEGE:
            CollegeUser.objects.create(
                user=user,
                college=validated_data['college'],
                role=validated_data['role']
            )

        # Generate JWT Token
        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)

        return user

    @staticmethod
    def send_verification_email(email, token):
        """Send email verification link."""
        verification_url = f"{settings.FRONTEND_URL}/verify-email/{token}/"
        subject = "Email Verification"
        message = f"Click the link to verify your email: {verification_url}"
        from_email = settings.DEFAULT_FROM_EMAIL
        recipient_list = [email]

        send_mail(subject, message, from_email, recipient_list)


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = self.context['request'].user
        
        current_password = attrs.get('current_password')
        new_password = attrs.get('new_password')
        confirm_password = attrs.get('confirm_password')
        
        if not user.check_password(current_password):
            raise ValidationError("Current password is incorrect.")
        
        if new_password != confirm_password:
            raise ValidationError("New password and confirm password do not match.")
        
        try:
            validate_password(new_password, user)
        except ValidationError as e:
            raise ValidationError({'new_password': e.messages})
        
        return attrs
    

from instutions.serializers import CollegeSerializer
from rest_framework import serializers
from .models import User, CollegeUser, College

class UserSerializer(serializers.ModelSerializer):
    college = CollegeSerializer(read_only=True)  # Fetch associated college details
    role = serializers.SerializerMethodField()  # Custom method to fetch role

    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'is_active', 'user_type', 'college', 'role']

    def get_role(self, obj):
        """Fetch the role dynamically based on the user type"""
        if obj.user_type == User.UserType.COLLEGE and hasattr(obj, 'college_user') and obj.college_user:
            return obj.college_user.role
        elif obj.user_type == User.UserType.COMPANY and hasattr(obj, 'company_user') and obj.company_user:
            return obj.company_user.role
        elif obj.user_type == User.UserType.PLATFORM and hasattr(obj, 'platform_user') and obj.platform_user:
            return obj.platform_user.role
        elif obj.user_type == User.UserType.STUDENT and hasattr(obj, 'student_user') and obj.student_user:
            return obj.student_user.role
        elif obj.user_type == User.UserType.GENERIC and hasattr(obj, 'generic_user') and obj.generic_user:
            return obj.generic_user.role
        return None  # If no role is assigned



class UserUpdateSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(max_length=255, required=False)
    last_name = serializers.CharField(max_length=255, required=False)
    email = serializers.EmailField(required=False)

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email']

    def validate_email(self, value):
        if User.objects.filter(email=value).exclude(id=self.instance.id).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance


class UserDeleteSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()

    def validate_user_id(self, value):
        if not User.objects.filter(id=value).exists():
            raise serializers.ValidationError("User not found.")
        return value


class ProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(read_only=True)
    profile_pic = serializers.ImageField(read_only=True) 

    class Meta:
        model = User
        fields = [
            'first_name', 'last_name', 'email', 'mobile',
            'date_of_birth', 'address_line_1', 'address_line_2', 'city', 'state',
            'country', 'postal_code', 'profile_pic'
        ]

    def validate_mobile(self, value):
        user = self.context['request'].user
        if User.objects.filter(mobile=value).exclude(id=user.id).exists():
            raise serializers.ValidationError("This mobile number is already registered.")
        return value

    def update(self, instance, validated_data):
        if 'first_name' in validated_data:
            instance.first_name = validated_data['first_name']
        if 'last_name' in validated_data:
            instance.last_name = validated_data['last_name']
        if 'mobile' in validated_data:
            instance.mobile = validated_data['mobile']
        if 'profile_pic' in validated_data:
            instance.profile_pic = validated_data['profile_pic']
        if 'date_of_birth' in validated_data:
            instance.date_of_birth = validated_data['date_of_birth']
        if 'address_line_1' in validated_data:
            instance.address_line_1 = validated_data['address_line_1']
        if 'address_line_2' in validated_data:
            instance.address_line_2 = validated_data['address_line_2']
        if 'city' in validated_data:
            instance.city = validated_data['city']
        if 'state' in validated_data:
            instance.state = validated_data['state']
        if 'country' in validated_data:
            instance.country = validated_data['country']
        if 'postal_code' in validated_data:
            instance.postal_code = validated_data['postal_code']
        
        instance.save()
        return instance


class ProfilePictureSerializer(serializers.ModelSerializer):
    profile_pic = serializers.ImageField(required=False)

    class Meta:
        model = User
        fields = ['profile_pic']

















