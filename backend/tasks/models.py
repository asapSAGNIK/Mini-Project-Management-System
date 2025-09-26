from django.db import models
from django.core.validators import MinLengthValidator, EmailValidator
from core.models import TimeStampedModel
from projects.models import Project
from core.constants import TASK_STATUS_CHOICES


class Task(TimeStampedModel):
    """Task model with project-scoped access."""
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='tasks',
        help_text="Project this task belongs to"
    )
    title = models.CharField(
        max_length=200,
        validators=[MinLengthValidator(3)],
        help_text="Task title"
    )
    description = models.TextField(
        blank=True,
        help_text="Detailed task description"
    )
    status = models.CharField(
        max_length=20,
        choices=TASK_STATUS_CHOICES,
        default='TODO',
        help_text="Current task status"
    )
    assignee_email = models.EmailField(
        blank=True,
        validators=[EmailValidator()],
        help_text="Email of the person assigned to this task"
    )
    due_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Task due date and time"
    )

    class Meta:
        db_table = 'tasks'
        indexes = [
            models.Index(fields=['project', 'status']),
            models.Index(fields=['project', 'assignee_email']),
            models.Index(fields=['status']),
            models.Index(fields=['assignee_email']),
        ]
        unique_together = [['project', 'title']]
        verbose_name = 'Task'
        verbose_name_plural = 'Tasks'

    def __str__(self):
        return f"{self.title} ({self.project.name})"

    def get_absolute_url(self):
        return f"/organizations/{self.project.organization.slug}/projects/{self.project.id}/tasks/{self.id}/"

    def is_overdue(self):
        """Check if task is overdue."""
        if not self.due_date:
            return False
        from django.utils import timezone
        return self.due_date < timezone.now() and self.status != 'DONE'


class TaskComment(TimeStampedModel):
    """Task comment model."""
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='comments',
        help_text="Task this comment belongs to"
    )
    content = models.TextField(
        help_text="Comment content"
    )
    author_email = models.EmailField(
        validators=[EmailValidator()],
        help_text="Email of the comment author"
    )

    class Meta:
        db_table = 'task_comments'
        indexes = [
            models.Index(fields=['task', 'created_at']),
            models.Index(fields=['author_email']),
        ]
        verbose_name = 'Task Comment'
        verbose_name_plural = 'Task Comments'

    def __str__(self):
        return f"Comment by {self.author_email} on {self.task.title}"


class TaskAttachment(TimeStampedModel):
    """Task attachment model for file uploads."""
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='attachments',
        help_text="Task this attachment belongs to"
    )
    file = models.FileField(
        upload_to='task_attachments/%Y/%m/%d/',
        help_text="Uploaded file"
    )
    name = models.CharField(
        max_length=255,
        help_text="Original file name"
    )
    size = models.BigIntegerField(
        help_text="File size in bytes"
    )
    content_type = models.CharField(
        max_length=100,
        help_text="MIME type of the file"
    )
    uploaded_by = models.EmailField(
        validators=[EmailValidator()],
        help_text="Email of the user who uploaded the file"
    )

    class Meta:
        db_table = 'task_attachments'
        indexes = [
            models.Index(fields=['task', 'created_at']),
            models.Index(fields=['uploaded_by']),
            models.Index(fields=['content_type']),
        ]
        verbose_name = 'Task Attachment'
        verbose_name_plural = 'Task Attachments'

    def __str__(self):
        return f"{self.name} on {self.task.title}"

    def get_file_size_display(self):
        """Return human-readable file size."""
        size = self.size
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size < 1024.0:
                return f"{size:.1f} {unit}"
            size /= 1024.0
        return f"{size:.1f} TB"

    def get_file_icon(self):
        """Return appropriate icon class based on content type."""
        if self.content_type.startswith('image/'):
            return 'image'
        elif self.content_type.startswith('video/'):
            return 'video'
        elif self.content_type.startswith('audio/'):
            return 'audio'
        elif self.content_type in ['application/pdf']:
            return 'pdf'
        elif self.content_type in ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']:
            return 'word'
        elif self.content_type in ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']:
            return 'excel'
        elif self.content_type in ['application/zip', 'application/x-rar-compressed']:
            return 'archive'
        else:
            return 'file'