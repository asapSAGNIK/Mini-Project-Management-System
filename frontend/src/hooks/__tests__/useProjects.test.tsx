import { renderHook, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { useProjects, useProjectStats } from '../useProjects';
import { GET_PROJECTS, GET_PROJECT_STATS } from '../../graphql/queries';

const mockProjectsData = {
  projects: [
    {
      id: '1',
      name: 'Test Project',
      description: 'A test project',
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
    },
  ],
};

const mockStatsData = {
  projectStats: {
    totalProjects: 1,
    activeProjects: 1,
    completedProjects: 0,
    totalTasks: 5,
    completedTasks: 3,
    completionRate: 60,
  },
};

const mocks = [
  {
    request: {
      query: GET_PROJECTS,
      variables: { organizationSlug: 'test-org', status: undefined },
    },
    result: {
      data: mockProjectsData,
    },
  },
  {
    request: {
      query: GET_PROJECT_STATS,
      variables: { organizationSlug: 'test-org' },
    },
    result: {
      data: mockStatsData,
    },
  },
];

describe('useProjects', () => {
  it('should return projects data', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={mocks} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(
      () => useProjects({ organizationSlug: 'test-org' }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.projects).toEqual(mockProjectsData.projects);
    expect(result.current.error).toBeUndefined();
  });

  it('should handle loading state', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={[]} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(
      () => useProjects({ organizationSlug: 'test-org' }),
      { wrapper }
    );

    expect(result.current.loading).toBe(true);
    expect(result.current.projects).toEqual([]);
  });
});

describe('useProjectStats', () => {
  it('should return stats data', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={mocks} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(
      () => useProjectStats('test-org'),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.stats).toEqual(mockStatsData.projectStats);
    expect(result.current.error).toBeUndefined();
  });
});
