
from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator


TASK_CATEGORY_CHOICES = [
    ('Errands', 'Errands'),
    ('Tutoring', 'Tutoring'),
    ('Cleaning', 'Cleaning'),
    ('Delivery', 'Delivery'),
    ('Repairs', 'Repairs'),
]


TASK_STATUS_CHOICES = [
    ('open', 'Open'),
    ('assigned', 'Assigned'),
    ('done', 'Done'),
]


class Task(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='posted_tasks',
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    area = models.CharField(max_length=150)
    category = models.CharField(
        max_length=20,
        choices=TASK_CATEGORY_CHOICES,
    )
    pay = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0.01)],
    )
    status = models.CharField(
        max_length=20,
        choices=TASK_STATUS_CHOICES,
        default='open',
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='assigned_tasks',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class Application(models.Model):
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='applications',
    )
    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='task_applications',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['task', 'applicant'],
                name='unique_task_applicant',
            )
        ]

    def __str__(self):
        return f"{self.applicant} - {self.task.title}"
