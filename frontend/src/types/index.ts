// Organization Types
export interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  createdAt: string;
}

// Project Types
export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  organization: Organization;
  taskCount: number;
  completedTasks: number;
}

export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';

// Task Types
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assigneeEmail: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  project: Project;
  comments: TaskComment[];
  attachments: TaskAttachment[];
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

// Comment Types
export interface TaskComment {
  id: string;
  content: string;
  authorEmail: string;
  createdAt: string;
  task: Task;
}

// Attachment Types
export interface TaskAttachment {
  id: string;
  name: string;
  size: number;
  contentType: string;
  fileSizeDisplay: string;
  fileIcon: string;
  uploadedBy: string;
  createdAt: string;
}

// Form Input Types
export interface ProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate?: string;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  assigneeEmail: string;
  dueDate?: string;
  projectId: string;
}

export interface CommentInput {
  content: string;
  authorEmail: string;
  taskId: string;
}

// API Response Types
export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
}
