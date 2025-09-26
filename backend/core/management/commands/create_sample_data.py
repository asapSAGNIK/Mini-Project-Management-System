from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import datetime, timedelta
from core.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment


class Command(BaseCommand):
    help = 'Create sample data for development and testing'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing data before creating sample data',
        )

    def handle(self, *args, **options):
        if options['clear']:
            self.stdout.write('Clearing existing data...')
            TaskComment.objects.all().delete()
            Task.objects.all().delete()
            Project.objects.all().delete()
            Organization.objects.all().delete()

        self.stdout.write('Creating sample organizations...')
        
        # Create organizations
        org1 = Organization.objects.create(
            name='Acme Corporation',
            slug='acme-corp',
            contact_email='admin@acme.com'
        )
        
        org2 = Organization.objects.create(
            name='TechStart Inc',
            slug='techstart',
            contact_email='hello@techstart.com'
        )

        self.stdout.write('Creating sample projects...')
        
        # Create projects for Acme Corporation
        project1 = Project.objects.create(
            organization=org1,
            name='Website Redesign',
            description='Complete redesign of the company website with modern UI/UX',
            status='ACTIVE',
            due_date=timezone.now().date() + timedelta(days=30)
        )
        
        project2 = Project.objects.create(
            organization=org1,
            name='Mobile App Development',
            description='Development of a mobile application for customer engagement',
            status='ACTIVE',
            due_date=timezone.now().date() + timedelta(days=60)
        )
        
        project3 = Project.objects.create(
            organization=org1,
            name='Database Migration',
            description='Migration from legacy database to new cloud-based system',
            status='COMPLETED',
            due_date=timezone.now().date() - timedelta(days=10)
        )

        # Create projects for TechStart Inc
        project4 = Project.objects.create(
            organization=org2,
            name='MVP Development',
            description='Minimum Viable Product for the startup',
            status='ACTIVE',
            due_date=timezone.now().date() + timedelta(days=45)
        )

        self.stdout.write('Creating sample tasks...')
        
        # Create tasks for Website Redesign
        task1 = Task.objects.create(
            project=project1,
            title='UI/UX Design',
            description='Create wireframes and mockups for the new website design',
            status='IN_PROGRESS',
            assignee_email='designer@acme.com',
            due_date=timezone.now() + timedelta(days=7)
        )
        
        task2 = Task.objects.create(
            project=project1,
            title='Frontend Development',
            description='Implement the frontend using React and TypeScript',
            status='TODO',
            assignee_email='developer@acme.com',
            due_date=timezone.now() + timedelta(days=14)
        )
        
        task3 = Task.objects.create(
            project=project1,
            title='Backend API Development',
            description='Develop RESTful APIs for the website',
            status='TODO',
            assignee_email='backend@acme.com',
            due_date=timezone.now() + timedelta(days=21)
        )

        # Create tasks for Mobile App Development
        task4 = Task.objects.create(
            project=project2,
            title='App Architecture',
            description='Design the mobile app architecture and tech stack',
            status='DONE',
            assignee_email='architect@acme.com',
            due_date=timezone.now() - timedelta(days=5)
        )
        
        task5 = Task.objects.create(
            project=project2,
            title='User Authentication',
            description='Implement user authentication and authorization',
            status='IN_PROGRESS',
            assignee_email='auth@acme.com',
            due_date=timezone.now() + timedelta(days=10)
        )

        # Create tasks for MVP Development (TechStart)
        task6 = Task.objects.create(
            project=project4,
            title='Market Research',
            description='Conduct market research and competitor analysis',
            status='DONE',
            assignee_email='research@techstart.com',
            due_date=timezone.now() - timedelta(days=3)
        )
        
        task7 = Task.objects.create(
            project=project4,
            title='Core Features Development',
            description='Develop the core features of the MVP',
            status='IN_PROGRESS',
            assignee_email='dev@techstart.com',
            due_date=timezone.now() + timedelta(days=20)
        )

        self.stdout.write('Creating sample comments...')
        
        # Create comments for tasks
        TaskComment.objects.create(
            task=task1,
            content='Initial wireframes look great! Need to incorporate feedback from stakeholders.',
            author_email='designer@acme.com'
        )
        
        TaskComment.objects.create(
            task=task1,
            content='Please ensure the design is mobile-responsive.',
            author_email='manager@acme.com'
        )
        
        TaskComment.objects.create(
            task=task5,
            content='Authentication system is working well. Need to add social login options.',
            author_email='auth@acme.com'
        )
        
        TaskComment.objects.create(
            task=task7,
            content='Core features are 70% complete. On track for MVP delivery.',
            author_email='dev@techstart.com'
        )

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created sample data:\n'
                f'- 2 Organizations\n'
                f'- 4 Projects\n'
                f'- 7 Tasks\n'
                f'- 4 Comments'
            )
        )
