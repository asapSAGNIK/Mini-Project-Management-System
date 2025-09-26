import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrg } from '../hooks/useOrg';
import { Project } from '../types';
import { getProjectStatusColor, getProjectStatusLabel } from '../utils/statusHelpers';
import { formatDate } from '../utils/formatDate';

interface ProjectCardProps {
  project: Project;
  organizationSlug: string;
  onStatusChange?: (projectId: string, newStatus: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, organizationSlug, onStatusChange }) => {
  const navigate = useNavigate();
  const { orgSlug } = useOrg();
  const statusColor = getProjectStatusColor(project.status);
  const statusLabel = getProjectStatusLabel(project.status);
  const isOverdue = project.isOverdue;

  const handleStatusChange = (newStatus: string) => {
    if (onStatusChange) {
      onStatusChange(project.id, newStatus);
    }
  };

  const handleCardClick = () => {
    navigate(`/organizations/${orgSlug || organizationSlug}/projects/${project.id}`);
  };

  return (
    <div 
      className="card hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors">
            {project.name}
          </h3>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
            {project.description}
          </p>
        </div>
        <select
          value={project.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className={`px-3 py-1 rounded-full text-xs font-medium border-0 ${statusColor} focus:outline-none focus:ring-2 focus:ring-primary-500`}
        >
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="space-y-3">
        {/* Task Count */}
        <div className="flex justify-between text-sm text-gray-600">
          <span>
            {project.completedTasks} of {project.taskCount} tasks completed
          </span>
        </div>

        {/* Due Date - Only show if project is not completed */}
        {project.dueDate && project.status !== 'COMPLETED' && (
          <div className="flex items-center text-sm">
            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className={`${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
              Due {formatDate(project.dueDate)}
              {isOverdue && ' (Overdue)'}
            </span>
          </div>
        )}

        {/* Completion Message - Only show if project is completed */}
        {project.status === 'COMPLETED' && (
          <div className="flex items-center text-sm">
            <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-green-600 font-medium">
              Project Completed
            </span>
          </div>
        )}

        {/* Created Date */}
        <div className="text-xs text-gray-500">
          Created {formatDate(project.createdAt)}
        </div>
      </div>
    </div>
  );
};
