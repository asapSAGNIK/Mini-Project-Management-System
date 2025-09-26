from django.test import TestCase
from graphene.test import Client
from project_management.schema import schema
from core.models import Organization
from projects.models import Project
from tasks.models import Task
from datetime import date, timedelta
from django.utils import timezone


class GraphQLTestCase(TestCase):
    def setUp(self):
        self.client = Client(schema)

        # Create test organization
        self.organization = Organization.objects.create(
            name="Test Organization", slug="test-org", contact_email="test@example.com"
        )

        # Create test project
        self.project = Project.objects.create(
            organization=self.organization,
            name="Test Project",
            description="A test project",
            status="ACTIVE",
            due_date=date.today() + timedelta(days=30),
        )

        # Create test task
        self.task = Task.objects.create(
            project=self.project,
            title="Test Task",
            description="A test task",
            status="TODO",
            assignee_email="assignee@example.com",
            due_date=timezone.now() + timedelta(days=7),
        )

    def test_get_organizations(self):
        query = """
        query {
            organizations {
                id
                name
                slug
                contactEmail
            }
        }
        """
        result = self.client.execute(query)
        self.assertIsNone(result.errors)
        self.assertEqual(len(result.data["organizations"]), 1)
        self.assertEqual(result.data["organizations"][0]["name"], "Test Organization")

    def test_get_organization_by_slug(self):
        query = """
        query GetOrganization($slug: String!) {
            organization(slug: $slug) {
                id
                name
                slug
                contactEmail
            }
        }
        """
        result = self.client.execute(query, variables={"slug": "test-org"})
        self.assertIsNone(result.errors)
        self.assertEqual(result.data["organization"]["name"], "Test Organization")

    def test_get_projects(self):
        query = """
        query GetProjects($organizationSlug: String!) {
            projects(organizationSlug: $organizationSlug) {
                id
                name
                description
                status
                taskCount
                completedTasks
                completionRate
            }
        }
        """
        result = self.client.execute(query, variables={"organizationSlug": "test-org"})
        self.assertIsNone(result.errors)
        self.assertEqual(len(result.data["projects"]), 1)
        self.assertEqual(result.data["projects"][0]["name"], "Test Project")

    def test_get_project_stats(self):
        query = """
        query GetProjectStats($organizationSlug: String!) {
            projectStats(organizationSlug: $organizationSlug) {
                totalProjects
                activeProjects
                completedProjects
                totalTasks
                completedTasks
                completionRate
            }
        }
        """
        result = self.client.execute(query, variables={"organizationSlug": "test-org"})
        self.assertIsNone(result.errors)
        stats = result.data["projectStats"]
        self.assertEqual(stats["totalProjects"], 1)
        self.assertEqual(stats["activeProjects"], 1)
        self.assertEqual(stats["totalTasks"], 1)
        self.assertEqual(stats["completedTasks"], 0)

    def test_get_tasks(self):
        query = """
        query GetTasks($projectId: ID!, $organizationSlug: String!) {
            tasks(projectId: $projectId, organizationSlug: $organizationSlug) {
                id
                title
                description
                status
                assigneeEmail
            }
        }
        """
        result = self.client.execute(
            query,
            variables={
                "projectId": str(self.project.id),
                "organizationSlug": "test-org",
            },
        )
        self.assertIsNone(result.errors)
        self.assertEqual(len(result.data["tasks"]), 1)
        self.assertEqual(result.data["tasks"][0]["title"], "Test Task")

    def test_create_project(self):
        mutation = """
        mutation CreateProject($organizationSlug: String!, $input: ProjectInput!) {
            createProject(organizationSlug: $organizationSlug, input: $input) {
                success
                errors
                project {
                    id
                    name
                    description
                    status
                }
            }
        }
        """
        result = self.client.execute(
            mutation,
            variables={
                "organizationSlug": "test-org",
                "input": {
                    "name": "New Project",
                    "description": "A new project",
                    "status": "ACTIVE",
                },
            },
        )
        self.assertIsNone(result.errors)
        self.assertTrue(result.data["createProject"]["success"])
        self.assertEqual(result.data["createProject"]["project"]["name"], "New Project")

    def test_create_task(self):
        mutation = """
        mutation CreateTask($organizationSlug: String!, $input: TaskInput!) {
            createTask(organizationSlug: $organizationSlug, input: $input) {
                success
                errors
                task {
                    id
                    title
                    description
                    status
                }
            }
        }
        """
        result = self.client.execute(
            mutation,
            variables={
                "organizationSlug": "test-org",
                "input": {
                    "title": "New Task",
                    "description": "A new task",
                    "status": "TODO",
                    "projectId": str(self.project.id),
                },
            },
        )
        self.assertIsNone(result.errors)
        self.assertTrue(result.data["createTask"]["success"])
        self.assertEqual(result.data["createTask"]["task"]["title"], "New Task")

    def test_add_task_comment(self):
        mutation = """
        mutation AddTaskComment($organizationSlug: String!, $input: CommentInput!) {
            addTaskComment(organizationSlug: $organizationSlug, input: $input) {
                success
                errors
                comment {
                    id
                    content
                    authorEmail
                }
            }
        }
        """
        result = self.client.execute(
            mutation,
            variables={
                "organizationSlug": "test-org",
                "input": {
                    "content": "A new comment",
                    "authorEmail": "commenter@example.com",
                    "taskId": str(self.task.id),
                },
            },
        )
        self.assertIsNone(result.errors)
        self.assertTrue(result.data["addTaskComment"]["success"])
        self.assertEqual(
            result.data["addTaskComment"]["comment"]["content"], "A new comment"
        )

    def test_organization_isolation(self):
        # Create another organization
        Organization.objects.create(
            name="Other Organization",
            slug="other-org",
            contact_email="other@example.com",
        )

        # Try to access projects from wrong organization
        query = """
        query GetProjects($organizationSlug: String!) {
            projects(organizationSlug: $organizationSlug) {
                id
                name
            }
        }
        """
        result = self.client.execute(query, variables={"organizationSlug": "other-org"})
        self.assertIsNone(result.errors)
        self.assertEqual(len(result.data["projects"]), 0)  # Should be empty

    def test_invalid_organization_slug(self):
        query = """
        query GetProjects($organizationSlug: String!) {
            projects(organizationSlug: $organizationSlug) {
                id
                name
            }
        }
        """
        result = self.client.execute(
            query, variables={"organizationSlug": "non-existent"}
        )
        self.assertIsNone(result.errors)
        self.assertEqual(len(result.data["projects"]), 0)  # Should be empty
