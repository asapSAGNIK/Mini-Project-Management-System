from django.contrib import admin
from .models import Task, TaskComment


class TaskCommentInline(admin.TabularInline):
    model = TaskComment
    extra = 0
    readonly_fields = ["created_at"]


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "project",
        "status",
        "assignee_email",
        "due_date",
        "created_at",
    ]
    list_filter = ["status", "project__organization", "created_at", "due_date"]
    search_fields = ["title", "description", "assignee_email", "project__name"]
    readonly_fields = ["created_at", "updated_at"]
    raw_id_fields = ["project"]
    inlines = [TaskCommentInline]

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("project", "project__organization")
        )


@admin.register(TaskComment)
class TaskCommentAdmin(admin.ModelAdmin):
    list_display = ["author_email", "task", "created_at"]
    list_filter = ["created_at", "author_email"]
    search_fields = ["content", "author_email", "task__title"]
    readonly_fields = ["created_at", "updated_at"]
    raw_id_fields = ["task"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("task", "task__project")
