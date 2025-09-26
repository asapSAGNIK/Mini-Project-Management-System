import { useQuery, useMutation } from '@apollo/client';
import { GET_PROJECTS, GET_PROJECT_STATS } from '../graphql/queries';
import { CREATE_PROJECT, UPDATE_PROJECT } from '../graphql/mutations';
import { ProjectInput } from '../types';

interface UseProjectsProps {
  organizationSlug: string;
  status?: string;
  search?: string;
}

export const useProjects = ({ organizationSlug, status, search }: UseProjectsProps) => {
  const { data, loading, error, refetch } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug, status, search },
    skip: !organizationSlug,
  });

  return {
    projects: data?.projects || [],
    loading,
    error,
    refetch,
  };
};

export const useProjectStats = (organizationSlug: string) => {
  const { data, loading, error } = useQuery(GET_PROJECT_STATS, {
    variables: { organizationSlug },
    skip: !organizationSlug,
  });

  return {
    stats: data?.projectStats || null,
    loading,
    error,
  };
};

export const useCreateProject = () => {
  const [createProject, { loading, error }] = useMutation(CREATE_PROJECT);

  const create = async (organizationSlug: string, input: ProjectInput) => {
    try {
      const result = await createProject({
        variables: { organizationSlug, input },
        refetchQueries: ['GetProjects', 'GetProjectStats'],
      });
      return result.data?.createProject;
    } catch (err) {
      console.error('Error creating project:', err);
      throw err;
    }
  };

  return { create, loading, error };
};

export const useUpdateProject = () => {
  const [updateProject, { loading, error }] = useMutation(UPDATE_PROJECT);

  const update = async (id: string, organizationSlug: string, input: ProjectInput) => {
    try {
      const result = await updateProject({
        variables: { id, organizationSlug, input },
        refetchQueries: ['GetProjects', 'GetProject', 'GetProjectStats'],
      });
      return result.data?.updateProject;
    } catch (err) {
      console.error('Error updating project:', err);
      throw err;
    }
  };

  return { update, loading, error };
};
