import React, { useState, useRef, useCallback } from 'react';
import { useMutation } from '@apollo/client';
import { UPLOAD_TASK_FILE } from '../graphql/mutations';

interface FileUploadProps {
  taskId: string;
  organizationSlug: string;
  onUploadSuccess?: () => void;
  onUploadError?: (error: string) => void;
}

interface FileWithPreview extends File {
  id: string;
  preview?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  taskId,
  organizationSlug,
  onUploadSuccess,
  onUploadError
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadFile] = useMutation(UPLOAD_TASK_FILE, {
    onCompleted: (data) => {
      if (data.uploadTaskFile.success) {
        onUploadSuccess?.();
        setUploading(false);
        setUploadProgress({});
      } else {
        onUploadError?.(data.uploadTaskFile.errors.join(', '));
        setUploading(false);
      }
    },
    onError: (error) => {
      onUploadError?.(error.message);
      setUploading(false);
    }
  });

  const validateFile = (file: File): string | null => {
    // File size validation (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return 'File size must be less than 10MB';
    }

    // File type validation
    const allowedTypes = [
      'image/jpeg',
      'image/png', 
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/zip',
      'application/x-rar-compressed'
    ];

    if (!allowedTypes.includes(file.type)) {
      return 'File type not supported';
    }

    return null;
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

  const handleFileUpload = useCallback(async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      onUploadError?.(validationError);
      return;
    }

    setUploading(true);
    setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));

    try {
      const base64File = await convertToBase64(file);
      
      await uploadFile({
        variables: {
          organizationSlug,
          taskId,
          file: base64File,
          fileName: file.name,
          contentType: file.type,
          uploadedBy: 'current-user@company.com' // TODO: Get from auth context
        }
      });

      setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
    } catch (error) {
      console.error('Upload error:', error);
      onUploadError?.('Upload failed');
    }
  }, [organizationSlug, taskId, uploadFile, onUploadError]);

  const handleFiles = useCallback((files: FileList) => {
    const fileArray = Array.from(files);
    
    // Validate files first
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];
    
    fileArray.forEach(file => {
      const validationError = validateFile(file);
      if (validationError) {
        invalidFiles.push(`${file.name}: ${validationError}`);
      } else {
        validFiles.push(file);
      }
    });
    
    // Show validation errors if any
    if (invalidFiles.length > 0) {
      onUploadError?.(invalidFiles.join('\n'));
    }
    
    // Add valid files to pending list
    if (validFiles.length > 0) {
      setPendingFiles(prev => [...prev, ...validFiles]);
      setShowPreview(true);
    }
  }, [onUploadError]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [handleFiles]);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleApproveUpload = useCallback(async () => {
    setUploading(true);
    setShowPreview(false);
    
    try {
      // Upload all pending files
      for (const file of pendingFiles) {
        await handleFileUpload(file);
      }
      
      // Clear pending files
      setPendingFiles([]);
      onUploadSuccess?.();
    } catch (error) {
      console.error('Upload error:', error);
      onUploadError?.('Upload failed');
    } finally {
      setUploading(false);
    }
  }, [pendingFiles, handleFileUpload, onUploadSuccess, onUploadError]);

  const handleCancelUpload = useCallback(() => {
    setPendingFiles([]);
    setShowPreview(false);
  }, []);

  const removePendingFile = useCallback((index: number) => {
    setPendingFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  return (
    <div className="file-upload-container">
      {showPreview && pendingFiles.length > 0 ? (
        <div className="file-preview-container">
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Files ready to upload ({pendingFiles.length})
            </h3>
            <div className="space-y-2">
              {pendingFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                      <span className="text-xs">📄</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(1)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removePendingFile(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Remove file"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleApproveUpload}
              disabled={uploading}
              className="btn-primary text-sm px-4 py-2"
            >
              {uploading ? 'Uploading...' : `Upload ${pendingFiles.length} file${pendingFiles.length !== 1 ? 's' : ''}`}
            </button>
            <button
              onClick={handleCancelUpload}
              disabled={uploading}
              className="btn-secondary text-sm px-4 py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`file-upload-dropzone ${
            isDragOver ? 'drag-over' : ''
          } ${uploading ? 'uploading' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          role="button"
          tabIndex={0}
          aria-label="Upload files by clicking or dragging and dropping"
        >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt,.doc,.docx,.xls,.xlsx,.zip,.rar"
          onChange={handleFileInput}
          className="hidden"
          aria-label="File input"
        />
        
        <div className="file-upload-content">
          {uploading ? (
            <div className="upload-progress">
              <svg className="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-xs text-gray-600 mt-1">Uploading...</p>
            </div>
          ) : (
            <>
              <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-sm font-medium text-gray-900 mb-1">
                Drop files here or click to upload
              </p>
              <p className="text-xs text-gray-500">
                Images, PDF, Documents, Archives (max 10MB)
              </p>
            </>
          )}
        </div>
        </div>
      )}

      <style jsx>{`
        .file-upload-container {
          width: 100%;
        }

        .file-preview-container {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 1rem;
          background-color: #f9fafb;
        }

        .file-upload-dropzone {
          border: 2px dashed #d1d5db;
          border-radius: 8px;
          padding: 1rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          background-color: #fafafa;
        }

        .file-upload-dropzone:hover {
          border-color: #3b82f6;
          background-color: #f0f9ff;
        }

        .file-upload-dropzone.drag-over {
          border-color: #3b82f6;
          background-color: #dbeafe;
          transform: scale(1.02);
        }

        .file-upload-dropzone.uploading {
          cursor: not-allowed;
          opacity: 0.7;
        }

        .file-upload-content {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .upload-progress {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .hidden {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default FileUpload;
