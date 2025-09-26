import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ProjectCard } from '../ProjectCard';
import { Project } from '../../types';

const mockProject: Project = {
  id: '1',
  name: 'Test Project',
  description: 'A test project description',
  status: 'ACTIVE',
  dueDate: '2024-12-31',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  organization: {
    id: '1',
    name: 'Test Organization',
    slug: 'test-org',
    contactEmail: 'test@example.com',
    createdAt: '2024-01-01T00:00:00Z',
  },
  taskCount: 5,
  completedTasks: 3,
  completionRate: 60,
  isOverdue: false,
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('ProjectCard', () => {
  it('renders project information correctly', () => {
    renderWithRouter(
      <ProjectCard project={mockProject} organizationSlug="test-org" />
    );

    expect(screen.getByText('Test Project')).toBeInTheDocument();
    expect(screen.getByText('A test project description')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('3 of 5 tasks completed')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('renders progress bar with correct percentage', () => {
    renderWithRouter(
      <ProjectCard project={mockProject} organizationSlug="test-org" />
    );

    const progressBar = screen.getByRole('progressbar', { hidden: true });
    expect(progressBar).toHaveStyle('width: 60%');
  });

  it('renders due date when provided', () => {
    renderWithRouter(
      <ProjectCard project={mockProject} organizationSlug="test-org" />
    );

    expect(screen.getByText(/Due/)).toBeInTheDocument();
  });

  it('renders overdue indicator when project is overdue', () => {
    const overdueProject = {
      ...mockProject,
      isOverdue: true,
    };

    renderWithRouter(
      <ProjectCard project={overdueProject} organizationSlug="test-org" />
    );

    expect(screen.getByText(/Overdue/)).toBeInTheDocument();
  });

  it('renders link to project detail page', () => {
    renderWithRouter(
      <ProjectCard project={mockProject} organizationSlug="test-org" />
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/organizations/test-org/projects/1');
  });
});
