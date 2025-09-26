import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { GET_PROJECT, GET_TASKS } from '../graphql/queries';
import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';
import { SearchInput } from '../components/SearchInput';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { TaskInput } from '../types';
import { useCreateTask, useUpdateTask } from '../hooks/useTasks';
import { useOrg } from '../hooks/useOrg';

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { orgSlug } = useOrg();
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const { data: projectData, loading: projectLoading, error: projectError } = useQuery(GET_PROJECT, {
    variables: { id, organizationSlug: orgSlug || 'acme-corp' },
    skip: !id,
  });

  const { data: tasksData, loading: tasksLoading, error: tasksError, refetch: refetchTasks } = useQuery(GET_TASKS, {
    variables: { 
      projectId: id, 
      organizationSlug: orgSlug || '',
      status: statusFilter || undefined,
      search: searchQuery || undefined,
    },
    skip: !id,
  });

  const { create: createTask, loading: createTaskLoading } = useCreateTask();
  const { update: updateTask } = useUpdateTask();

  const handleCreateTask = async (data: TaskInput) => {
    try {
      const result = await createTask(orgSlug || 'acme-corp', {
        ...data,
        projectId: id!,
      });
      if (result?.success) {
        setShowCreateTask(false);
      } else {
        console.error('Error creating task:', result?.errors);
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const task = tasksData?.tasks?.find((t: any) => t.id === taskId);
      if (task) {
        await updateTask(taskId, orgSlug || '', {
          title: task.title,
          description: task.description,
          status: newStatus,
          assigneeEmail: task.assigneeEmail,
          dueDate: task.dueDate,
          projectId: id!,
        });
        // The mutation will automatically refetch queries
      }
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  if (projectLoading || tasksLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (projectError || tasksError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">
          Error loading project: {projectError?.message || tasksError?.message}
        </p>
      </div>
    );
  }

  const project = projectData?.project;
  const tasks = tasksData?.tasks || [];

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Project not found.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Project Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                project.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                project.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                project.status === 'ON_HOLD' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {project.status}
              </span>
            </div>
            <p className="text-gray-600">{project.description}</p>
          </div>
          <div className="flex items-center">
            <Link 
              to={`/organizations/${orgSlug}`} 
              className="btn-secondary inline-flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
          </div>
        </div>
        
        {project.dueDate && (
          <div className="mt-4 text-sm text-gray-600">
            Due: {new Date(project.dueDate).toLocaleDateString()}
            {project.isOverdue && (
              <span className="ml-2 text-red-600 font-medium">(Overdue)</span>
            )}
          </div>
        )}
      </div>

      {/* Project Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card text-center">
          <h3 className="text-lg font-medium text-gray-900">Total Tasks</h3>
          <p className="text-3xl font-bold text-primary-600">{project.taskCount}</p>
        </div>
        <div className="card text-center">
          <h3 className="text-lg font-medium text-gray-900">Completed Tasks</h3>
          <p className="text-3xl font-bold text-green-600">{project.completedTasks}</p>
        </div>
        <div className="card text-center">
          <h3 className="text-lg font-medium text-gray-900">Completion Rate</h3>
          <p className="text-3xl font-bold text-blue-600">{project.completionRate}%</p>
        </div>
      </div>

      {/* Tasks Section */}
      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          <h2 className="text-xl font-semibold text-gray-900">Tasks</h2>
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search tasks..."
              className="w-full sm:w-64"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-full sm:w-auto"
              aria-label="Filter tasks by status"
            >
              <option value="">All Status</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <button
              onClick={() => setShowCreateTask(true)}
              className="btn-primary w-full sm:w-auto"
              aria-label="Create new task"
            >
              Create Task
            </button>
          </div>
        </div>
        
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No tasks found. Create your first task to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task: any) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleTaskStatusChange}
                organizationSlug={orgSlug}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      {showCreateTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Task</h3>
              <TaskForm
                projectId={id}
                onSubmit={handleCreateTask}
                onCancel={() => setShowCreateTask(false)}
                loading={createTaskLoading}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
