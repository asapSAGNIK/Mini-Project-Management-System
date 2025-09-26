import { useMutation } from '@apollo/client';
import { UPLOAD_TASK_FILE } from '../graphql/mutations';

interface UseFileUploadProps {
  organizationSlug: string;
  taskId: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export const useFileUpload = ({
  organizationSlug,
  taskId,
  onSuccess,
  onError
}: UseFileUploadProps) => {
  const [uploadFile, { loading, error }] = useMutation(UPLOAD_TASK_FILE, {
    onCompleted: (data) => {
      if (data.uploadTaskFile.success) {
        onSuccess?.();
      } else {
        onError?.(data.uploadTaskFile.errors.join(', '));
      }
    },
    onError: (error) => {
      onError?.(error.message);
    }
  });

  const uploadFileToTask = async (file: File) => {
    try {
      // Convert file to base64
      const base64File = await convertToBase64(file);
      
      await uploadFile({
        variables: {
          organizationSlug,
          taskId,
          file: base64File,
          fileName: file.name,
          contentType: file.type,
          uploadedBy: 'user@example.com' // TODO: Get from auth context
        }
      });
    } catch (error) {
      console.error('Upload error:', error);
      onError?.('Upload failed');
    }
  };

  return {
    uploadFileToTask,
    loading,
    error
  };
};

const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix to get just the base64 string
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};
