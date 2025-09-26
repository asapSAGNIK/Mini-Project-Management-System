from django.db import models
from django.core.validators import MinLengthValidator
from core.models import TimeStampedModel, Organization
from core.constants import PROJECT_STATUS_CHOICES


class Project(TimeStampedModel):
    """Project model with organization-scoped access."""
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='projects',
        help_text="Organization this project belongs to"
    )
    name = models.CharField(
        max_length=200,
        validators=[MinLengthValidator(3)],
        help_text="Project name"
    )
    description = models.TextField(
        blank=True,
        help_text="Detailed project description"
    )
    status = models.CharField(
        max_length=20,
        choices=PROJECT_STATUS_CHOICES,
        default='ACTIVE',
        help_text="Current project status"
    )
    due_date = models.DateField(
        null=True,
        blank=True,
        help_text="Project due date"
    )

    class Meta:
        db_table = 'projects'
        indexes = [
            models.Index(fields=['organization', 'status']),
            models.Index(fields=['organization', 'due_date']),
            models.Index(fields=['status']),
        ]
        unique_together = [['organization', 'name']]
        verbose_name = 'Project'
        verbose_name_plural = 'Projects'

    def __str__(self):
        return f"{self.name} ({self.organization.name})"

    def get_absolute_url(self):
        return f"/organizations/{self.organization.slug}/projects/{self.id}/"

    def get_task_count(self):
        """Get total number of tasks for this project."""
        return self.tasks.count()

    def get_completed_task_count(self):
        """Get number of completed tasks for this project."""
        return self.tasks.filter(status='DONE').count()

    def get_completion_rate(self):
        """Calculate project completion rate based on tasks."""
        total_tasks = self.get_task_count()
        if total_tasks == 0:
            return 0
        completed_tasks = self.get_completed_task_count()
        return round((completed_tasks / total_tasks) * 100, 2)

    def is_overdue(self):
        """Check if project is overdue."""
        if not self.due_date:
            return False
        from django.utils import timezone
        return self.due_date < timezone.now().date() and self.status != 'COMPLETED'
