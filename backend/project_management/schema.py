import graphene
from graphene_django import DjangoObjectType
from django.db.models import Q
from core.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment, TaskAttachment
from core.constants import PROJECT_STATUS_CHOICES, TASK_STATUS_CHOICES
from graphql import GraphQLError
from django.core.validators import validate_email
from django.core.exceptions import ValidationError as DjangoValidationError


def _choice_values(choices):
    return {c[0] for c in choices}


PROJECT_STATUS_VALUES = _choice_values(PROJECT_STATUS_CHOICES)
TASK_STATUS_VALUES = _choice_values(TASK_STATUS_CHOICES)


def _validate_status(value: str, allowed: set, field_name: str):
    if value and value not in allowed:
        raise GraphQLError(
            f"Invalid {field_name}: '{value}'. Allowed: {sorted(list(allowed))}",
            extensions={"code": "BAD_USER_INPUT", "field": field_name},
        )


def _validate_required_str(value: str, field_name: str, min_len: int = 1):
    if value is None or not isinstance(value, str) or len(value.strip()) < min_len:
        raise GraphQLError(
            f"{field_name} must be at least {min_len} characters",
            extensions={"code": "BAD_USER_INPUT", "field": field_name},
        )


def _validate_optional_email(value: str, field_name: str):
    if value:
        try:
            validate_email(value)
        except DjangoValidationError:
            raise GraphQLError(
                f"Invalid email for {field_name}",
                extensions={"code": "BAD_USER_INPUT", "field": field_name},
            )


# GraphQL Types
class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = "__all__"


class ProjectType(DjangoObjectType):
    task_count = graphene.Int()
    completed_tasks = graphene.Int()
    completion_rate = graphene.Float()
    is_overdue = graphene.Boolean()

    class Meta:
        model = Project
        fields = "__all__"

    def resolve_task_count(self, info):
        return self.get_task_count()

    def resolve_completed_tasks(self, info):
        return self.get_completed_task_count()

    def resolve_completion_rate(self, info):
        return self.get_completion_rate()

    def resolve_is_overdue(self, info):
        return self.is_overdue()


class TaskType(DjangoObjectType):
    is_overdue = graphene.Boolean()

    class Meta:
        model = Task
        fields = "__all__"

    def resolve_is_overdue(self, info):
        return self.is_overdue()


class TaskCommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = "__all__"


class TaskAttachmentType(DjangoObjectType):
    file_size_display = graphene.String()
    file_icon = graphene.String()

    class Meta:
        model = TaskAttachment
        fields = "__all__"

    def resolve_file_size_display(self, info):
        return self.get_file_size_display()

    def resolve_file_icon(self, info):
        return self.get_file_icon()


# Input Types
class ProjectInput(graphene.InputObjectType):
    name = graphene.String(required=True)
    description = graphene.String()
    status = graphene.String()
    due_date = graphene.Date()


class TaskInput(graphene.InputObjectType):
    title = graphene.String(required=True)
    description = graphene.String()
    status = graphene.String()
    assignee_email = graphene.String()
    due_date = graphene.DateTime()
    project_id = graphene.ID(required=True)


class CommentInput(graphene.InputObjectType):
    content = graphene.String(required=True)
    author_email = graphene.String(required=True)
    task_id = graphene.ID(required=True)


class OrganizationInput(graphene.InputObjectType):
    name = graphene.String(required=True)
    slug = graphene.String(required=True)
    contact_email = graphene.String(required=True)


# Queries
class Query(graphene.ObjectType):
    # Organization queries
    organizations = graphene.List(OrganizationType)
    organization = graphene.Field(OrganizationType, slug=graphene.String(required=True))

    # Project queries
    projects = graphene.List(
        ProjectType,
        organization_slug=graphene.String(required=True),
        status=graphene.String(),
        search=graphene.String(description="Search in project name and description"),
        first=graphene.Int(description="Max items to return (default 50, max 100)"),
        after=graphene.ID(description="Return items with id greater than this cursor"),
    )
    project = graphene.Field(
        ProjectType,
        id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True),
    )
    project_stats = graphene.Field(
        lambda: ProjectStatsType, organization_slug=graphene.String(required=True)
    )

    # Task queries
    tasks = graphene.List(
        TaskType,
        project_id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True),
        status=graphene.String(),
        search=graphene.String(description="Search in task title and description"),
        first=graphene.Int(description="Max items to return (default 50, max 100)"),
        after=graphene.ID(description="Return items with id greater than this cursor"),
    )
    task = graphene.Field(
        TaskType,
        id=graphene.ID(required=True),
        organization_slug=graphene.String(required=True),
    )

    def resolve_organizations(self, info):
        return Organization.objects.all()

    def resolve_organization(self, info, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            return None

    def resolve_projects(
        self, info, organization_slug, status=None, search=None, first=None, after=None
    ):
        _validate_status(status, PROJECT_STATUS_VALUES, "status")
        try:
            organization = Organization.objects.get(slug=organization_slug)
            projects = Project.objects.filter(organization=organization).order_by("id")
            if status:
                projects = projects.filter(status=status)
            if search:
                projects = projects.filter(
                    Q(name__icontains=search) | Q(description__icontains=search)
                )
            # Pagination: after is an id cursor
            if after:
                try:
                    after_id = int(after)
                    projects = projects.filter(id__gt=after_id)
                except ValueError:
                    raise GraphQLError(
                        "Invalid 'after' cursor; expected ID",
                        extensions={"code": "BAD_USER_INPUT", "field": "after"},
                    )
            # Clamp page size
            page_size = 50 if first is None else max(1, min(first, 100))
            projects = projects[:page_size]
            return projects
        except Organization.DoesNotExist:
            return []

    def resolve_project(self, info, id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            return Project.objects.get(id=id, organization=organization)
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return None

    def resolve_project_stats(self, info, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            projects = Project.objects.filter(organization=organization)

            total_projects = projects.count()
            active_projects = projects.filter(status="ACTIVE").count()
            completed_projects = projects.filter(status="COMPLETED").count()

            # Calculate completion rate based on PROJECT completion, not task completion
            completed_projects_count = projects.filter(status="COMPLETED").count()
            completion_rate = 0
            if total_projects > 0:
                completion_rate = round(
                    (completed_projects_count / total_projects) * 100, 2
                )

            # Still need to calculate task stats for the stats display
            total_tasks = Task.objects.filter(
                project__organization=organization
            ).count()
            completed_tasks = Task.objects.filter(
                project__organization=organization, status="DONE"
            ).count()

            return ProjectStatsType(
                total_projects=total_projects,
                active_projects=active_projects,
                completed_projects=completed_projects,
                total_tasks=total_tasks,
                completed_tasks=completed_tasks,
                completion_rate=completion_rate,
            )
        except Organization.DoesNotExist:
            return None

    def resolve_tasks(
        self,
        info,
        project_id,
        organization_slug,
        status=None,
        search=None,
        first=None,
        after=None,
    ):
        _validate_status(status, TASK_STATUS_VALUES, "status")
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=project_id, organization=organization)
            tasks = Task.objects.filter(project=project).order_by("id")
            if status:
                tasks = tasks.filter(status=status)
            if search:
                tasks = tasks.filter(
                    Q(title__icontains=search) | Q(description__icontains=search)
                )
            if after:
                try:
                    after_id = int(after)
                    tasks = tasks.filter(id__gt=after_id)
                except ValueError:
                    raise GraphQLError(
                        "Invalid 'after' cursor; expected ID",
                        extensions={"code": "BAD_USER_INPUT", "field": "after"},
                    )
            page_size = 50 if first is None else max(1, min(first, 100))
            tasks = tasks[:page_size]
            return tasks
        except (Organization.DoesNotExist, Project.DoesNotExist):
            return []

    def resolve_task(self, info, id, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            return Task.objects.get(id=id, project__organization=organization)
        except (Organization.DoesNotExist, Task.DoesNotExist):
            return None


# Project Stats Type
class ProjectStatsType(graphene.ObjectType):
    total_projects = graphene.Int()
    active_projects = graphene.Int()
    completed_projects = graphene.Int()
    total_tasks = graphene.Int()
    completed_tasks = graphene.Int()
    completion_rate = graphene.Float()


# Mutations
class CreateProject(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        input = ProjectInput(required=True)

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, organization_slug, input):
        try:
            _validate_status(input.status, PROJECT_STATUS_VALUES, "status")
            _validate_required_str(input.name, "name", min_len=3)
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.create(
                organization=organization,
                name=input.name,
                description=input.description or "",
                status=input.status or "ACTIVE",
                due_date=input.due_date,
            )
            return CreateProject(project=project, success=True, errors=[])
        except Organization.DoesNotExist:
            return CreateProject(success=False, errors=["Organization not found"])
        except Exception as e:
            return CreateProject(success=False, errors=[str(e)])


class UpdateProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
        input = ProjectInput(required=True)

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(id=id, organization=organization)

            _validate_required_str(input.name, "name", min_len=3)
            project.name = input.name
            project.description = input.description or project.description
            if input.status:
                _validate_status(input.status, PROJECT_STATUS_VALUES, "status")
                project.status = input.status
                # If project is being completed, mark all tasks as completed
                if input.status == "COMPLETED":
                    from tasks.models import Task

                    Task.objects.filter(project=project).update(status="DONE")
            if input.due_date:
                project.due_date = input.due_date

            project.save()
            return UpdateProject(project=project, success=True, errors=[])
        except Organization.DoesNotExist:
            return UpdateProject(success=False, errors=["Organization not found"])
        except Project.DoesNotExist:
            return UpdateProject(success=False, errors=["Project not found"])
        except Exception as e:
            return UpdateProject(success=False, errors=[str(e)])


class CreateTask(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        input = TaskInput(required=True)

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, organization_slug, input):
        try:
            _validate_status(input.status, TASK_STATUS_VALUES, "status")
            _validate_required_str(input.title, "title", min_len=3)
            _validate_optional_email(input.assignee_email, "assignee_email")
            organization = Organization.objects.get(slug=organization_slug)
            project = Project.objects.get(
                id=input.project_id, organization=organization
            )

            task = Task.objects.create(
                project=project,
                title=input.title,
                description=input.description or "",
                status=input.status or "TODO",
                assignee_email=input.assignee_email or "",
                due_date=input.due_date,
            )
            return CreateTask(task=task, success=True, errors=[])
        except Organization.DoesNotExist:
            return CreateTask(success=False, errors=["Organization not found"])
        except Project.DoesNotExist:
            return CreateTask(success=False, errors=["Project not found"])
        except Exception as e:
            return CreateTask(success=False, errors=[str(e)])


class UpdateTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        organization_slug = graphene.String(required=True)
        input = TaskInput(required=True)

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            task = Task.objects.get(id=id, project__organization=organization)

            _validate_required_str(input.title, "title", min_len=3)
            _validate_optional_email(input.assignee_email, "assignee_email")
            task.title = input.title
            task.description = input.description or task.description
            if input.status:
                _validate_status(input.status, TASK_STATUS_VALUES, "status")
                task.status = input.status
            if input.assignee_email:
                task.assignee_email = input.assignee_email
            if input.due_date:
                task.due_date = input.due_date

            task.save()
            return UpdateTask(task=task, success=True, errors=[])
        except Organization.DoesNotExist:
            return UpdateTask(success=False, errors=["Organization not found"])
        except Task.DoesNotExist:
            return UpdateTask(success=False, errors=["Task not found"])
        except Exception as e:
            return UpdateTask(success=False, errors=[str(e)])


class AddTaskComment(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        input = CommentInput(required=True)

    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, organization_slug, input):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            task = Task.objects.get(
                id=input.task_id, project__organization=organization
            )

            comment = TaskComment.objects.create(
                task=task, content=input.content, author_email=input.author_email
            )
            return AddTaskComment(comment=comment, success=True, errors=[])
        except Organization.DoesNotExist:
            return AddTaskComment(success=False, errors=["Organization not found"])
        except Task.DoesNotExist:
            return AddTaskComment(success=False, errors=["Task not found"])
        except Exception as e:
            return AddTaskComment(success=False, errors=[str(e)])


class UploadTaskFile(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        task_id = graphene.ID(required=True)
        file = graphene.String(required=True)  # Base64 encoded file
        file_name = graphene.String(required=True)
        content_type = graphene.String(required=True)
        uploaded_by = graphene.String(required=True)

    attachment = graphene.Field(TaskAttachmentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(
        self,
        info,
        organization_slug,
        task_id,
        file,
        file_name,
        content_type,
        uploaded_by,
    ):
        try:
            import base64
            from django.core.files.base import ContentFile

            # Validate organization access
            organization = Organization.objects.get(slug=organization_slug)
            task = Task.objects.get(id=task_id, project__organization=organization)

            # Validate file size (max 10MB)
            file_data = base64.b64decode(file)
            if len(file_data) > 10 * 1024 * 1024:  # 10MB
                return UploadTaskFile(
                    success=False, errors=["File size exceeds 10MB limit"]
                )

            # Validate file type
            allowed_types = [
                "image/jpeg",
                "image/png",
                "image/gif",
                "image/webp",
                "application/pdf",
                "text/plain",
                "application/msword",
                "application/vnd.openxmlformats-officedocument."
                "wordprocessingml.document",
                "application/vnd.ms-excel",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/zip",
                "application/x-rar-compressed",
            ]
            if content_type not in allowed_types:
                return UploadTaskFile(success=False, errors=["File type not allowed"])

            # Create file object
            file_obj = ContentFile(file_data, name=file_name)

            # Create attachment
            attachment = TaskAttachment.objects.create(
                task=task,
                file=file_obj,
                name=file_name,
                size=len(file_data),
                content_type=content_type,
                uploaded_by=uploaded_by,
            )

            return UploadTaskFile(attachment=attachment, success=True, errors=[])

        except Organization.DoesNotExist:
            return UploadTaskFile(success=False, errors=["Organization not found"])
        except Task.DoesNotExist:
            return UploadTaskFile(success=False, errors=["Task not found"])
        except Exception as e:
            return UploadTaskFile(success=False, errors=[str(e)])


class DeleteTaskFile(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        attachment_id = graphene.ID(required=True)

    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, organization_slug, attachment_id):
        try:
            # Validate organization access
            organization = Organization.objects.get(slug=organization_slug)
            attachment = TaskAttachment.objects.get(
                id=attachment_id, task__project__organization=organization
            )

            # Delete the file from storage
            if attachment.file:
                attachment.file.delete(save=False)

            # Delete the database record
            attachment.delete()

            return DeleteTaskFile(success=True, errors=[])

        except Organization.DoesNotExist:
            return DeleteTaskFile(success=False, errors=["Organization not found"])
        except TaskAttachment.DoesNotExist:
            return DeleteTaskFile(success=False, errors=["File not found"])
        except Exception as e:
            return DeleteTaskFile(success=False, errors=[str(e)])


class CreateOrganization(graphene.Mutation):
    class Arguments:
        input = OrganizationInput(required=True)

    organization = graphene.Field(OrganizationType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, input):
        try:
            _validate_required_str(input.name, "name", min_len=2)
            _validate_required_str(input.slug, "slug", min_len=2)
            _validate_optional_email(input.contact_email, "contact_email")
            org = Organization.objects.create(
                name=input.name,
                slug=input.slug,
                contact_email=input.contact_email,
            )
            return CreateOrganization(organization=org, success=True, errors=[])
        except Exception as e:
            return CreateOrganization(success=False, errors=[str(e)])


class Mutation(graphene.ObjectType):
    # Organizations
    create_organization = CreateOrganization.Field()
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    add_task_comment = AddTaskComment.Field()
    upload_task_file = UploadTaskFile.Field()
    delete_task_file = DeleteTaskFile.Field()


schema = graphene.Schema(query=Query, mutation=Mutation)
