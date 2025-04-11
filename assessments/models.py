from django.db import models,transaction
from django.core.exceptions import ValidationError
from django.utils import timezone
from users.models import User
from courses.models import Course
from instutions.models import College
from companies.models import Company
import logging

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    parent = models.ForeignKey(
        'self', null=True, blank=True, on_delete=models.CASCADE, related_name='subcategories'
    )

    class Meta:
        indexes = [
            models.Index(fields=['name']),
        ]

    def __str__(self):
        return f"{self.parent.name} → {self.name}" if self.parent else self.name


class Assessment(models.Model):
    title = models.CharField(
        max_length=255, 
        unique=True
    )
    subject = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )
    description = models.TextField(
        blank=True
    )
    category = models.ForeignKey(
        Category, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name="assessments"
    )
    company = models.ForeignKey(
        Company, 
        on_delete=models.CASCADE, 
        related_name="assessments"
    )
    courses = models.ManyToManyField(
        Course,
        blank=True
    )
    assigned_date = models.DateField(null=True, blank=True)
    assigned_time = models.TimeField(null=True, blank=True)

    created_by = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name="created_assessments"
    )
    assigned_to = models.ManyToManyField(
        College, 
        null=True, 
        blank=True, 
        related_name="assigned_assessments"
    )
    confirmed_by = models.ManyToManyField(
        College, 
        blank=True,
        related_name='confirmed_assessments' 
    )
    is_active = models.BooleanField(
        default=True
    )
    is_timed = models.BooleanField(
        default=False
    )
    duration = models.DurationField(
        null=True, 
        blank=True, 
        help_text="Duration format: HH:MM:SS"
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    updated_at = models.DateTimeField(
        auto_now=True
    )
    question_paper_id = models.CharField(
        max_length=20, unique=True, editable=False
    )

    class Meta:
        indexes = [
            models.Index(fields=["is_active"]),
            models.Index(fields=["created_at"]),
        ]

    def clean(self):
        """Ensure valid duration for timed assessments."""
        if self.is_timed and (not self.duration or self.duration.total_seconds() <= 0):
            raise ValidationError("Timed assessments must have a valid duration.")
    
    def save(self, *args, **kwargs):
        if not self.question_paper_id:
            base_prefix = f"{self.company.companyid}"  # Company-based prefix
            last_assessment = Assessment.objects.filter(question_paper_id__startswith=base_prefix).order_by('-id').first()
            
            if last_assessment:
                last_number = int(last_assessment.question_paper_id[-3:])  # Extract last 3 digits
                new_number = last_number + 1
            else:
                new_number = 1  # Start from 001 if no previous records

            self.question_paper_id = f"{base_prefix}{-new_number:03d}"  # Format with leading zeros

        super().save(*args, **kwargs)

    # def save(self, *args, **kwargs):
        if not self.question_paper_id:
            base_prefix = f"{self.company.companyid}"  # Company-based prefix
            new_number = 1  # Default starting number

            try:
                with transaction.atomic():  # Ensure atomicity to prevent race conditions
                    # Get the highest number for the given company, stripped of the prefix
                    last_assessment = Assessment.objects.filter(
                        company=self.company
                    ).order_by('-question_paper_id').first()

                    if last_assessment:
                        # Increment the number from the last one
                        last_number = int(last_assessment.question_paper_id.split('-')[-1])
                        new_number = last_number + 1

                    # Generate the new question_paper_id
                    self.question_paper_id = f"{base_prefix}-{str(new_number).zfill(3)}"

                    # Ensure uniqueness by checking if the ID already exists (in case of race condition)
                    while Assessment.objects.filter(question_paper_id=self.question_paper_id).exists():
                        new_number += 1
                        self.question_paper_id = f"{base_prefix}-{str(new_number).zfill(3)}"

                    # Save the object
                    super().save(*args, **kwargs)

            except Exception as e:
                logging.error(f"Error saving Assessment with ID {self.question_paper_id}: {e}")
                raise

    def __str__(self):
        return f"{self.title} ({self.category.name if self.category_id else 'Uncategorized'})"


class Question(models.Model):
    TEXT = 'text'
    MCQ = 'mcq'
    QUESTION_TYPES = (
        (TEXT, 'Text'),
        (MCQ, 'Multiple Choice'),
    )

    assessment = models.ForeignKey(Assessment, on_delete=models.CASCADE, related_name='questions',blank=True, null=True)
    question_type = models.CharField(max_length=10, choices=QUESTION_TYPES)
    content = models.CharField(max_length=255)
    points = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['assessment', 'content'], name='unique_assessment_question')
        ]

    def clean(self):
        """Ensure MCQs have options."""
        if self.question_type == self.MCQ and not self.options.exists():
            raise ValidationError("MCQ questions must have at least one option.")

    @property
    def options_list(self):
        return self.options.all()

    def calculate_score(self, answer):
        """Compute score based on the answer."""
        if self.question_type == self.TEXT:
            return self.points if answer.answer_text and answer.answer_text.strip() else 0
        elif self.question_type == self.MCQ:
            return self.points if answer.selected_option and answer.selected_option.is_correct else 0
        return 0

    def __str__(self):
        return f"{self.content} ({self.assessment.title})"


class Option(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    text = models.CharField(max_length=255)
    is_correct = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['question', 'text'], name='unique_option_text')
        ]

    def clean(self):
        """Ensure only MCQ questions have options."""
        if self.question.question_type != Question.MCQ:
            raise ValidationError("Options can only be added to MCQ questions.")

    def __str__(self):
        return self.text


class AssessmentAttempt(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assessment_attempts')
    assessment = models.ForeignKey(Assessment, on_delete=models.CASCADE, related_name='attempts')
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    score = models.PositiveIntegerField(default=0, editable=False)


    def save(self, *args, **kwargs):
        """Calculate score when completed."""
        if self.completed_at and not self.pk:
            self.score = self.calculate_score()
        super().save(*args, **kwargs)

    def calculate_score(self):
        """Compute total score for the attempt."""
        return sum(answer.question.calculate_score(answer) for answer in self.answers.all())

    def is_time_exceeded(self):
        """Check if attempt exceeded the allotted time."""
        if not self.assessment.is_timed or not self.completed_at:
            return False
        return (self.completed_at - self.started_at) > self.assessment.duration

    def complete(self):
        """Mark the attempt as completed."""
        if not self.completed_at:
            self.completed_at = timezone.now()
            if self.is_time_exceeded():
                self.score = 0  # Penalization if exceeded time
            else:
                self.score = self.calculate_score()
            self.save()

    def __str__(self):
        return f"{self.user} - {self.assessment.title} Attempt"


class AssessmentAnswer(models.Model):
    attempt = models.ForeignKey(AssessmentAttempt, on_delete=models.CASCADE, related_name='answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    selected_option = models.ForeignKey(Option, on_delete=models.CASCADE, null=True, blank=True)
    answer_text = models.TextField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['attempt', 'question'], name='unique_attempt_question')
        ]

    def clean(self):
        """Validate answer format based on question type."""
        if self.question.question_type == Question.MCQ:
            if not self.selected_option:
                raise ValidationError("MCQ questions require a selected option.")
            if self.answer_text:
                raise ValidationError("MCQ questions should not have answer text.")
        elif self.question.question_type == Question.TEXT:
            if self.selected_option:
                raise ValidationError("Text questions should not have a selected option.")
            if not self.answer_text:
                raise ValidationError("Text questions require an answer text.")

    def __str__(self):
        return f"Answer to {self.question.content} by {self.attempt.user}"


from django.contrib.auth import get_user_model

User = get_user_model()

       
class Notification(models.Model):
    college = models.ForeignKey(
        College,
        on_delete=models.CASCADE,
         null=True,  
         blank=True, 
        related_name='notifications'  # THIS IS REQUIRED FOR reverse lookup
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.email} - {self.message[:30]}"