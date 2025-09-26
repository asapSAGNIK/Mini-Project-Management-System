from django.db import models
from django.utils import timezone
from django.core.validators import EmailValidator
from django.utils.text import slugify


class TimeStampedModel(models.Model):
    """Abstract base class with self-updating 'created_at' and 'updated_at' fields."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Organization(models.Model):
    """Organization model for multi-tenancy support."""
    name = models.CharField(max_length=100, help_text="Organization name")
    slug = models.SlugField(
        max_length=100, 
        unique=True, 
        help_text="URL-friendly organization identifier"
    )
    contact_email = models.EmailField(
        help_text="Primary contact email for the organization"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'organizations'
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['contact_email']),
        ]
        verbose_name = 'Organization'
        verbose_name_plural = 'Organizations'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return f"/organizations/{self.slug}/"