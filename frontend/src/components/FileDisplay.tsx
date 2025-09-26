import React from 'react';
import { useMutation } from '@apollo/client';
import { DELETE_TASK_FILE } from '../graphql/mutations';

interface TaskAttachment {
  id: string;
  name: string;
  size: number;
  contentType: string;
  fileSizeDisplay: string;
  fileIcon: string;
  uploadedBy: string;
  createdAt: string;
}

interface FileDisplayProps {
  attachments: TaskAttachment[];
  onDownload?: (attachment: TaskAttachment) => void;
  onDelete?: (attachmentId: string) => void;
  showActions?: boolean;
  organizationSlug?: string;
  onDeleteSuccess?: () => void;
}

const FileDisplay: React.FC<FileDisplayProps> = ({
  attachments,
  onDownload,
  onDelete,
  showActions = true,
  organizationSlug,
  onDeleteSuccess
}) => {
  const [deleteFile] = useMutation(DELETE_TASK_FILE, {
    onCompleted: (data) => {
      if (data.deleteTaskFile.success) {
        onDeleteSuccess?.();
      } else {
        console.error('Delete failed:', data.deleteTaskFile.errors);
      }
    },
    onError: (error) => {
      console.error('Delete error:', error);
    }
  });

  const handleDelete = async (attachmentId: string) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await deleteFile({
          variables: {
            organizationSlug,
            attachmentId
          }
        });
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };
  const getFileIcon = (contentType: string, fileIcon: string) => {
    const iconMap: { [key: string]: string } = {
      image: '🖼️',
      video: '🎥',
      audio: '🎵',
      pdf: '📄',
      word: '📝',
      excel: '📊',
      archive: '📦',
      file: '📄'
    };

    return iconMap[fileIcon] || '📄';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (attachments.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm">No files attached</p>
      </div>
    );
  }

  return (
    <div className="file-display-container">
      <div className="grid gap-2">
        {attachments.map((attachment) => (
          <div
            key={attachment.id}
            className="file-item bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 flex-1 min-w-0">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm">
                      {getFileIcon(attachment.contentType, attachment.fileIcon)}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate" title={attachment.name}>
                    {attachment.name}
                  </p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>{attachment.fileSizeDisplay}</span>
                    <span>•</span>
                    <span>{formatDate(attachment.createdAt)}</span>
                  </div>
                </div>
              </div>

              {showActions && (
                <div className="flex items-center space-x-2 ml-4">
                  {onDownload && (
                    <button
                      onClick={() => onDownload(attachment)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Download file"
                      aria-label={`Download ${attachment.name}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleDelete(attachment.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title="Delete file"
                    aria-label={`Delete ${attachment.name}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileDisplay;
