import React, { useState } from 'react';
import { useProjects, useProjectStats, useCreateProject, useUpdateProject } from '../hooks/useProjects';
import { useOrg } from '../hooks/useOrg';
import { ProjectStatsDisplay } from '../components/StatsCard';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectForm } from '../components/ProjectForm';
import { SearchInput } from '../components/SearchInput';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ProjectInput } from '../types';

export const Dashboard: React.FC = () => {
  const { orgSlug } = useOrg();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const { projects, loading: projectsLoading, error: projectsError } = useProjects({
    organizationSlug: orgSlug || '',
    status: statusFilter || undefined,
    search: searchQuery || undefined,
  });
  
  const { stats, loading: statsLoading } = useProjectStats(orgSlug || '');
  const { create, loading: createLoading } = useCreateProject();
  const { update: updateProject } = useUpdateProject();

  const handleCreateProject = async (data: ProjectInput) => {
    try {
      if (!orgSlug) {
        console.error('Organization slug is missing.');
        return;
      }
      const result = await create(orgSlug, data);
      if (result?.success) {
        setShowCreateForm(false);
      } else {
        console.error('Error creating project:', result?.errors);
      }
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const handleProjectStatusChange = async (projectId: string, newStatus: string) => {
    try {
      if (!orgSlug) {
        console.error('Organization slug is missing.');
        return;
      }
      
      // Find the project to get its current data
      const project = projects.find((p: any) => p.id === projectId);
      if (!project) {
        console.error('Project not found');
        return;
      }
      
      const result = await updateProject(projectId, orgSlug, { 
        name: project.name,
        description: project.description,
        status: newStatus as any
      });
      if (result?.success) {
        console.log(`Project ${projectId} status changed to ${newStatus}`);
      } else {
        console.error('Error updating project status:', result?.errors);
      }
    } catch (error) {
      console.error('Error updating project status:', error);
    }
  };

  if (projectsError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading projects: {projectsError.message}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Manage your projects and tasks efficiently
        </p>
      </div>

      {/* Stats Cards */}
      <ProjectStatsDisplay stats={stats} loading={statsLoading} />

      {/* Projects Section */}
      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          <h2 className="text-xl font-semibold text-gray-900">Projects</h2>
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search projects..."
              className="w-full sm:w-64"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-full sm:w-auto"
              aria-label="Filter projects by status"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary w-full sm:w-auto"
              aria-label="Create new project"
            >
              Create Project
            </button>
          </div>
        </div>
        
        {projectsLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No projects found. Create your first project to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project: any) => (
              <ProjectCard
                key={project.id}
                project={project}
                organizationSlug={orgSlug || ''}
                onStatusChange={handleProjectStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Project</h3>
              <ProjectForm
                onSubmit={handleCreateProject}
                onCancel={() => setShowCreateForm(false)}
                loading={createLoading}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
