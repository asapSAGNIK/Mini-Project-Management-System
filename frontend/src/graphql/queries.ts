import { gql } from '@apollo/client';

// Organization Queries
export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    organizations {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
`;

export const GET_ORGANIZATION = gql`
  query GetOrganization($slug: String!) {
    organization(slug: $slug) {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
`;

// Project Queries
export const GET_PROJECTS = gql`
  query GetProjects($organizationSlug: String!, $status: String, $search: String) {
    projects(organizationSlug: $organizationSlug, status: $status, search: $search) {
      id
      name
      description
      status
      dueDate
      createdAt
      updatedAt
      taskCount
      completedTasks
      completionRate
      isOverdue
      organization {
        id
        name
        slug
      }
    }
  }
`;

export const GET_PROJECT = gql`
  query GetProject($id: ID!, $organizationSlug: String!) {
    project(id: $id, organizationSlug: $organizationSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
      updatedAt
      taskCount
      completedTasks
      completionRate
      isOverdue
      organization {
        id
        name
        slug
      }
    }
  }
`;

export const GET_PROJECT_STATS = gql`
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
`;

// Task Queries
export const GET_TASKS = gql`
  query GetTasks($projectId: ID!, $organizationSlug: String!, $status: String, $search: String) {
    tasks(projectId: $projectId, organizationSlug: $organizationSlug, status: $status, search: $search) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      updatedAt
      isOverdue
      project {
        id
        name
        organization {
          id
          slug
        }
      }
      comments {
        id
        content
        authorEmail
        createdAt
      }
      attachments {
        id
        name
        size
        contentType
        fileSizeDisplay
        fileIcon
        uploadedBy
        createdAt
      }
    }
  }
`;

export const GET_TASK = gql`
  query GetTask($id: ID!, $organizationSlug: String!) {
    task(id: $id, organizationSlug: $organizationSlug) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      updatedAt
      isOverdue
      project {
        id
        name
        organization {
          id
          slug
        }
      }
      comments {
        id
        content
        authorEmail
        createdAt
      }
      attachments {
        id
        name
        size
        contentType
        fileSizeDisplay
        fileIcon
        uploadedBy
        createdAt
      }
    }
  }
`;
