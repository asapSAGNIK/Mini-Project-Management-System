import { useQuery, useMutation } from '@apollo/client';
import { GET_TASKS, GET_TASK } from '../graphql/queries';
import { CREATE_TASK, UPDATE_TASK, ADD_TASK_COMMENT } from '../graphql/mutations';
import { TaskInput, CommentInput } from '../types';

interface UseTasksProps {
  projectId: string;
  organizationSlug: string;
  status?: string;
  search?: string;
}

export const useTasks = ({ projectId, organizationSlug, status, search }: UseTasksProps) => {
  const { data, loading, error, refetch } = useQuery(GET_TASKS, {
    variables: { projectId, organizationSlug, status, search },
    skip: !projectId || !organizationSlug,
  });

  return {
    tasks: data?.tasks || [],
    loading,
    error,
    refetch,
  };
};

export const useTask = (taskId: string, organizationSlug: string) => {
  const { data, loading, error } = useQuery(GET_TASK, {
    variables: { id: taskId, organizationSlug },
    skip: !taskId || !organizationSlug,
  });

  return {
    task: data?.task || null,
    loading,
    error,
  };
};

export const useCreateTask = () => {
  const [createTask, { loading, error }] = useMutation(CREATE_TASK);

  const create = async (organizationSlug: string, input: TaskInput) => {
    try {
      const result = await createTask({
        variables: { organizationSlug, input },
        refetchQueries: ['GetTasks', 'GetProjects', 'GetProject'],
      });
      return result.data?.createTask;
    } catch (err) {
      console.error('Error creating task:', err);
      throw err;
    }
  };

  return { create, loading, error };
};

export const useUpdateTask = () => {
  const [updateTask, { loading, error }] = useMutation(UPDATE_TASK);

  const update = async (id: string, organizationSlug: string, input: TaskInput) => {
    try {
      const result = await updateTask({
        variables: { id, organizationSlug, input },
        refetchQueries: ['GetTasks', 'GetTask', 'GetProject', 'GetProjects'],
      });
      return result.data?.updateTask;
    } catch (err) {
      console.error('Error updating task:', err);
      throw err;
    }
  };

  return { update, loading, error };
};

export const useAddTaskComment = () => {
  const [addComment, { loading, error }] = useMutation(ADD_TASK_COMMENT);

  const add = async (organizationSlug: string, input: CommentInput) => {
    try {
      const result = await addComment({
        variables: { organizationSlug, input },
        refetchQueries: ['GetTask'],
      });
      return result.data?.addTaskComment;
    } catch (err) {
      console.error('Error adding comment:', err);
      throw err;
    }
  };

  return { add, loading, error };
};
