import { gql } from '@apollo/client';

// Project Mutations
export const CREATE_PROJECT = gql`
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
        createdAt
        organization {
          id
          slug
        }
      }
    }
  }
`;

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: ID!, $organizationSlug: String!, $input: ProjectInput!) {
    updateProject(id: $id, organizationSlug: $organizationSlug, input: $input) {
      success
      errors
      project {
        id
        name
        description
        status
        dueDate
        updatedAt
        organization {
          id
          slug
        }
      }
    }
  }
`;

// Task Mutations
export const CREATE_TASK = gql`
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
        createdAt
        project {
          id
          name
          organization {
            id
            slug
          }
        }
      }
    }
  }
`;

export const UPDATE_TASK = gql`
  mutation UpdateTask($id: ID!, $organizationSlug: String!, $input: TaskInput!) {
    updateTask(id: $id, organizationSlug: $organizationSlug, input: $input) {
      success
      errors
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        updatedAt
        project {
          id
          name
          organization {
            id
            slug
          }
        }
      }
    }
  }
`;

// Comment Mutations
export const ADD_TASK_COMMENT = gql`
  mutation AddTaskComment($organizationSlug: String!, $input: CommentInput!) {
    addTaskComment(organizationSlug: $organizationSlug, input: $input) {
      success
      errors
      comment {
        id
        content
        authorEmail
        createdAt
        task {
          id
          title
        }
      }
    }
  }
`;

export const CREATE_ORGANIZATION = gql`
  mutation CreateOrganization($input: OrganizationInput!) {
    createOrganization(input: $input) {
      success
      errors
      organization {
        id
        name
        slug
        contactEmail
      }
    }
  }
`;

// File Upload Mutation
export const UPLOAD_TASK_FILE = gql`
  mutation UploadTaskFile($organizationSlug: String!, $taskId: ID!, $file: String!, $fileName: String!, $contentType: String!, $uploadedBy: String!) {
    uploadTaskFile(
      organizationSlug: $organizationSlug
      taskId: $taskId
      file: $file
      fileName: $fileName
      contentType: $contentType
      uploadedBy: $uploadedBy
    ) {
      success
      errors
      attachment {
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

// File Delete Mutation
export const DELETE_TASK_FILE = gql`
  mutation DeleteTaskFile($organizationSlug: String!, $attachmentId: ID!) {
    deleteTaskFile(
      organizationSlug: $organizationSlug
      attachmentId: $attachmentId
    ) {
      success
      errors
    }
  }
`;

