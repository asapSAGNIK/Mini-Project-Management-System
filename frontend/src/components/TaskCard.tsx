import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Task } from '../types';
import { getTaskStatusColor, getTaskStatusLabel } from '../utils/statusHelpers';
import { formatDateTime, isOverdue } from '../utils/formatDate';

interface TaskCardProps {
  task: Task;
  onStatusChange?: (taskId: string, newStatus: string) => void;
  organizationSlug?: string;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onStatusChange, organizationSlug }) => {
  const navigate = useNavigate();
  const statusColor = getTaskStatusColor(task.status);
  const statusLabel = getTaskStatusLabel(task.status);
  const taskIsOverdue = isOverdue(task.dueDate);

  const handleStatusChange = (newStatus: string) => {
    if (onStatusChange) {
      onStatusChange(task.id, newStatus);
    }
  };

  const handleCardClick = () => {
    navigate(`/organizations/${organizationSlug}/projects/${task.project?.id}/tasks/${task.id}`);
  };

  return (
    <div 
      className="card hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-medium text-gray-900 flex-1 hover:text-primary-600 transition-colors">
          {task.title}
        </h3>
        <select
          value={task.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className={`px-2 py-1 rounded-full text-xs font-medium border-0 ${statusColor} focus:outline-none focus:ring-2 focus:ring-primary-500`}
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>


      <div className="space-y-2">
        {/* Assignee */}
        {task.assigneeEmail && (
          <div className="flex items-center text-sm text-gray-600">
            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>{task.assigneeEmail}</span>
          </div>
        )}

        {/* Due Date */}
        {task.dueDate && (
          <div className="flex items-center text-sm">
            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className={`${taskIsOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
              Due {formatDateTime(task.dueDate)}
              {taskIsOverdue && ' (Overdue)'}
            </span>
          </div>
        )}

        {/* Comments Count */}
        <div className="flex items-center text-sm text-gray-600">
          <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>{task.comments?.length || 0} comment{(task.comments?.length || 0) !== 1 ? 's' : ''}</span>
        </div>

        {/* Files Count */}
        <div className="flex items-center text-sm text-gray-600">
          <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{task.attachments?.length || 0} file{(task.attachments?.length || 0) !== 1 ? 's' : ''}</span>
        </div>

        {/* Created Date */}
        <div className="text-xs text-gray-500">
          Created {formatDateTime(task.createdAt)}
        </div>
      </div>
    </div>
  );
};
