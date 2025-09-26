# Multi-Tenant Project Management System

A full-stack project management tool built with Django (GraphQL), PostgreSQL, and React (TypeScript, TailwindCSS) featuring organization-based multi-tenancy.

## 🏗️ Architecture

- **Backend**: Django 4.x + GraphQL + PostgreSQL
- **Frontend**: React 18+ + TypeScript + TailwindCSS + Apollo Client
- **Key Feature**: Organization-based data isolation (multi-tenancy)

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **PostgreSQL 12+** (or use Docker)
- **Git** for version control

### Automated Setup (Recommended)

**For Linux/macOS:**
```bash
chmod +x setup.sh
./setup.sh
```

**For Windows:**
```cmd
setup.bat
```

### Manual Setup

#### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate (Windows)
   venv\Scripts\activate
   
   # Activate (macOS/Linux)
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

5. **Setup PostgreSQL database:**
   ```sql
   CREATE DATABASE project_management_db;
   CREATE USER project_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE project_management_db TO project_user;
   ```

6. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

7. **Install pre-commit hooks (optional but recommended):**
   ```bash
   pre-commit install
   ```

8. **Create sample data:**
   ```bash
   python manage.py create_sample_data
   ```

9. **Create superuser (optional):**
   ```bash
   python manage.py createsuperuser
   ```

10. **Start development server:**
   ```bash
   python manage.py runserver
   ```

#### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run linting and formatting (optional but recommended):**
   ```bash
   npm run lint
   npm run format
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

### Docker Setup (Alternative)

If you prefer using Docker:

```bash
# Start all services
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

## 📁 Project Structure

```
├── backend/                 # Django backend
│   ├── project_management/  # Django project settings
│   ├── core/               # Core models and utilities
│   ├── projects/           # Project management app
│   ├── tasks/              # Task management app
│   └── requirements.txt    # Python dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Utility functions
│   │   ├── graphql/        # GraphQL queries/mutations
│   │   ├── types/          # TypeScript types
│   │   └── constants/      # Constants and enums
│   └── package.json        # Node dependencies
└── README.md              # This file
```

## 🔧 Development

### Backend Development

- **GraphQL Playground**: http://localhost:8000/graphql/
- **Admin Panel**: http://localhost:8000/admin/
- **API Documentation**: Available in GraphQL playground

### Frontend Development

- **Development Server**: http://localhost:3000
- **Hot Reload**: Enabled by default
- **TypeScript**: Strict mode enabled

## 📚 API Documentation

### GraphQL Endpoints

**Base URL**: `http://localhost:8000/graphql/`

### Queries

#### Get Organizations
```graphql
query GetOrganizations {
  organizations {
    id
    name
    slug
    contactEmail
    createdAt
  }
}
```

#### Get Projects
```graphql
query GetProjects($organizationSlug: String!, $status: String) {
  projects(organizationSlug: $organizationSlug, status: $status) {
    id
    name
    description
    status
    dueDate
    taskCount
    completedTasks
    completionRate
    isOverdue
  }
}
```

#### Get Project Stats
```graphql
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
```

#### Get Tasks
```graphql
query GetTasks($projectId: ID!, $organizationSlug: String!, $status: String) {
  tasks(projectId: $projectId, organizationSlug: $organizationSlug, status: $status) {
    id
    title
    description
    status
    assigneeEmail
    dueDate
    isOverdue
  }
}
```

### Mutations

#### Create Project
```graphql
mutation CreateProject($organizationSlug: String!, $input: ProjectInput!) {
  createProject(organizationSlug: $organizationSlug, input: $input) {
    success
    errors
    project {
      id
      name
      description
      status
      dueDate
    }
  }
}
```

#### Create Task
```graphql
mutation CreateTask($organizationSlug: String!, $input: TaskInput!) {
  createTask(organizationSlug: $organizationSlug, input: $input) {
    success
    errors
    task {
      id
      title
      description
      status
      assigneeEmail
      dueDate
    }
  }
}
```

#### Add Task Comment
```graphql
mutation AddTaskComment($organizationSlug: String!, $input: CommentInput!) {
  addTaskComment(organizationSlug: $organizationSlug, input: $input) {
    success
    errors
    comment {
      id
      content
      authorEmail
      createdAt
    }
  }
}
```

### Input Types

#### ProjectInput
```graphql
input ProjectInput {
  name: String!
  description: String
  status: String
  dueDate: Date
}
```

#### TaskInput
```graphql
input TaskInput {
  title: String!
  description: String
  status: String
  assigneeEmail: String
  dueDate: DateTime
  projectId: ID!
}
```

#### CommentInput
```graphql
input CommentInput {
  content: String!
  authorEmail: String!
  taskId: ID!
}
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
python manage.py test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Deployment

### Docker (Optional)
```bash
# Build and run with Docker Compose
docker-compose up --build
```

### Manual Deployment
1. Set `DEBUG=False` in backend settings
2. Configure production database
3. Run `python manage.py collectstatic`
4. Build frontend: `npm run build`
5. Serve with your preferred WSGI server

## 🔐 Security Features

- **Multi-tenancy**: Organization-based data isolation
- **Input Validation**: Server-side validation for all inputs
- **CORS Configuration**: Properly configured for frontend
- **Environment Variables**: No hardcoded secrets

## 📊 Features

### Core Features
- ✅ Organization management
- ✅ Project creation and management
- ✅ Task assignment and tracking
- ✅ Comment system for tasks
- ✅ Project statistics and reporting
- ✅ Responsive design

### Advanced Features
- 🔄 Real-time updates (GraphQL subscriptions)
- 🔍 Advanced search and filtering
- 📁 File attachments
- 📧 Email notifications
- 📈 Analytics dashboard

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For questions or support, please open an issue in the repository.
