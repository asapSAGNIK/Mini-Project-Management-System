import { PROJECT_STATUS_OPTIONS, TASK_STATUS_OPTIONS, STATUS_COLORS } from '../constants';
import { ProjectStatus, TaskStatus } from '../types';

/**
 * Get status color class for projects
 */
export const getProjectStatusColor = (status: ProjectStatus): string => {
  return STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Get status color class for tasks
 */
export const getTaskStatusColor = (status: TaskStatus): string => {
  return STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Get status label for projects
 */
export const getProjectStatusLabel = (status: ProjectStatus): string => {
  const option = PROJECT_STATUS_OPTIONS.find(opt => opt.value === status);
  return option?.label || status;
};

/**
 * Get status label for tasks
 */
export const getTaskStatusLabel = (status: TaskStatus): string => {
  const option = TASK_STATUS_OPTIONS.find(opt => opt.value === status);
  return option?.label || status;
};

/**
 * Check if status indicates completion
 */
export const isCompletedStatus = (status: ProjectStatus | TaskStatus): boolean => {
  return status === 'COMPLETED' || status === 'DONE';
};

/**
 * Check if status indicates active work
 */
export const isActiveStatus = (status: ProjectStatus | TaskStatus): boolean => {
  return status === 'ACTIVE' || status === 'IN_PROGRESS';
};
