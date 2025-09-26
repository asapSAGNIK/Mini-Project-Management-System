from django.test import TestCase
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import date, timedelta
from core.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment
from core.constants import PROJECT_STATUS_CHOICES, TASK_STATUS_CHOICES


class OrganizationModelTest(TestCase):
    def setUp(self):
        self.organization = Organization.objects.create(
            name='Test Organization',
            slug='test-org',
            contact_email='test@example.com'
        )

    def test_organization_creation(self):
        self.assertEqual(self.organization.name, 'Test Organization')
        self.assertEqual(self.organization.slug, 'test-org')
        self.assertEqual(self.organization.contact_email, 'test@example.com')

    def test_organization_str(self):
        self.assertEqual(str(self.organization), 'Test Organization')

    def test_organization_slug_auto_generation(self):
        org = Organization.objects.create(
            name='Another Organization',
            contact_email='another@example.com'
        )
        self.assertEqual(org.slug, 'another-organization')

    def test_organization_unique_slug(self):
        with self.assertRaises(Exception):
            Organization.objects.create(
                name='Test Organization',
                slug='test-org',  # Same slug
                contact_email='test2@example.com'
            )


class ProjectModelTest(TestCase):
    def setUp(self):
        self.organization = Organization.objects.create(
            name='Test Organization',
            slug='test-org',
            contact_email='test@example.com'
        )
        self.project = Project.objects.create(
            organization=self.organization,
            name='Test Project',
            description='A test project',
            status='ACTIVE',
            due_date=date.today() + timedelta(days=30)
        )

    def test_project_creation(self):
        self.assertEqual(self.project.name, 'Test Project')
        self.assertEqual(self.project.organization, self.organization)
        self.assertEqual(self.project.status, 'ACTIVE')

    def test_project_str(self):
        expected = f"Test Project ({self.organization.name})"
        self.assertEqual(str(self.project), expected)

    def test_project_get_task_count(self):
        # Create some tasks
        Task.objects.create(
            project=self.project,
            title='Task 1',
            status='TODO'
        )
        Task.objects.create(
            project=self.project,
            title='Task 2',
            status='DONE'
        )
        self.assertEqual(self.project.get_task_count(), 2)

    def test_project_get_completed_task_count(self):
        # Create tasks with different statuses
        Task.objects.create(
            project=self.project,
            title='Task 1',
            status='TODO'
        )
        Task.objects.create(
            project=self.project,
            title='Task 2',
            status='DONE'
        )
        Task.objects.create(
            project=self.project,
            title='Task 3',
            status='DONE'
        )
        self.assertEqual(self.project.get_completed_task_count(), 2)

    def test_project_get_completion_rate(self):
        # Create tasks
        Task.objects.create(project=self.project, title='Task 1', status='TODO')
        Task.objects.create(project=self.project, title='Task 2', status='DONE')
        Task.objects.create(project=self.project, title='Task 3', status='DONE')
        
        completion_rate = self.project.get_completion_rate()
        self.assertEqual(completion_rate, 66.67)  # 2/3 * 100

    def test_project_is_overdue(self):
        # Test overdue project
        overdue_project = Project.objects.create(
            organization=self.organization,
            name='Overdue Project',
            due_date=date.today() - timedelta(days=1),
            status='ACTIVE'
        )
        self.assertTrue(overdue_project.is_overdue())

        # Test completed project (not overdue)
        completed_project = Project.objects.create(
            organization=self.organization,
            name='Completed Project',
            due_date=date.today() - timedelta(days=1),
            status='COMPLETED'
        )
        self.assertFalse(completed_project.is_overdue())


class TaskModelTest(TestCase):
    def setUp(self):
        self.organization = Organization.objects.create(
            name='Test Organization',
            slug='test-org',
            contact_email='test@example.com'
        )
        self.project = Project.objects.create(
            organization=self.organization,
            name='Test Project',
            status='ACTIVE'
        )
        self.task = Task.objects.create(
            project=self.project,
            title='Test Task',
            description='A test task',
            status='TODO',
            assignee_email='assignee@example.com',
            due_date=timezone.now() + timedelta(days=7)
        )

    def test_task_creation(self):
        self.assertEqual(self.task.title, 'Test Task')
        self.assertEqual(self.task.project, self.project)
        self.assertEqual(self.task.status, 'TODO')

    def test_task_str(self):
        expected = f"Test Task ({self.project.name})"
        self.assertEqual(str(self.task), expected)

    def test_task_is_overdue(self):
        # Test overdue task
        overdue_task = Task.objects.create(
            project=self.project,
            title='Overdue Task',
            due_date=timezone.now() - timedelta(hours=1),
            status='TODO'
        )
        self.assertTrue(overdue_task.is_overdue())

        # Test completed task (not overdue)
        completed_task = Task.objects.create(
            project=self.project,
            title='Completed Task',
            due_date=timezone.now() - timedelta(hours=1),
            status='DONE'
        )
        self.assertFalse(completed_task.is_overdue())

    def test_task_get_organization(self):
        self.assertEqual(self.task.get_organization(), self.organization)


class TaskCommentModelTest(TestCase):
    def setUp(self):
        self.organization = Organization.objects.create(
            name='Test Organization',
            slug='test-org',
            contact_email='test@example.com'
        )
        self.project = Project.objects.create(
            organization=self.organization,
            name='Test Project',
            status='ACTIVE'
        )
        self.task = Task.objects.create(
            project=self.project,
            title='Test Task',
            status='TODO'
        )
        self.comment = TaskComment.objects.create(
            task=self.task,
            content='A test comment',
            author_email='author@example.com'
        )

    def test_comment_creation(self):
        self.assertEqual(self.comment.content, 'A test comment')
        self.assertEqual(self.comment.task, self.task)
        self.assertEqual(self.comment.author_email, 'author@example.com')

    def test_comment_str(self):
        expected = f"Comment by author@example.com on {self.task.title}"
        self.assertEqual(str(self.comment), expected)

    def test_comment_get_organization(self):
        self.assertEqual(self.comment.get_organization(), self.organization)
