import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TaskInput } from '../types';
import { TASK_STATUS_OPTIONS } from '../constants';

const taskSchema = z.object({
  title: z.string().min(3, 'Task title must be at least 3 characters'),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']).optional(),
  assigneeEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
  dueDate: z.string().optional(),
  projectId: z.string().min(1, 'Project is required'),
});

interface TaskFormProps {
  initialData?: Partial<TaskInput>;
  onSubmit: (data: TaskInput) => void;
  onCancel: () => void;
  loading?: boolean;
  projectId?: string;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  projectId,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      status: initialData?.status || 'TODO',
      assigneeEmail: initialData?.assigneeEmail || '',
      dueDate: initialData?.dueDate || '',
      projectId: initialData?.projectId || projectId || '',
    },
  });

  const handleFormSubmit = (data: TaskInput) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Task Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
          Task Title *
        </label>
        <input
          {...register('title')}
          type="text"
          id="title"
          className="input-field"
          placeholder="Enter task title"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          {...register('description')}
          id="description"
          rows={3}
          className="input-field"
          placeholder="Enter task description"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Status */}
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
          Status
        </label>
        <select
          {...register('status')}
          id="status"
          className="input-field"
        >
          {TASK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.status && (
          <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
        )}
      </div>

      {/* Assignee Email */}
      <div>
        <label htmlFor="assigneeEmail" className="block text-sm font-medium text-gray-700 mb-2">
          Assignee Email
        </label>
        <input
          {...register('assigneeEmail')}
          type="email"
          id="assigneeEmail"
          className="input-field"
          placeholder="Enter assignee email"
        />
        {errors.assigneeEmail && (
          <p className="mt-1 text-sm text-red-600">{errors.assigneeEmail.message}</p>
        )}
      </div>

      {/* Due Date */}
      <div>
        <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-2">
          Due Date
        </label>
        <input
          {...register('dueDate')}
          type="datetime-local"
          id="dueDate"
          className="input-field"
        />
        {errors.dueDate && (
          <p className="mt-1 text-sm text-red-600">{errors.dueDate.message}</p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Task'}
        </button>
      </div>
    </form>
  );
};
