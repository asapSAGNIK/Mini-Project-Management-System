import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { GET_TASK } from '../graphql/queries';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { CommentForm } from '../components/CommentForm';
import { CommentList } from '../components/CommentList';
import FileUpload from '../components/FileUpload';
import FileDisplay from '../components/FileDisplay';
import { formatDateTime } from '../utils/formatDate';

export const TaskDetail: React.FC = () => {
  const { taskId, slug } = useParams<{ taskId: string; slug: string }>();
  const [showCommentForm, setShowCommentForm] = useState(false);

  const { data, loading, error, refetch } = useQuery(GET_TASK, {
    variables: { id: taskId, organizationSlug: slug },
    skip: !taskId || !slug,
  });

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !data?.task) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Unable to load task.</p>
      </div>
    );
  }

  const task = data.task;

  const handleCommentSuccess = () => {
    setShowCommentForm(false);
    refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
        <Link 
          to={`/organizations/${slug}/projects/${task.project.id}`} 
          className="btn-secondary inline-flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Project
        </Link>
      </div>

      <div className="card">
        <p className="text-gray-700 mb-4">{task.description || 'No description provided.'}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <span className="font-medium">Status:</span> {task.status}
          </div>
          {task.assigneeEmail && (
            <div>
              <span className="font-medium">Assignee:</span> {task.assigneeEmail}
            </div>
          )}
          {task.dueDate && (
            <div>
              <span className="font-medium">Due:</span> {formatDateTime(task.dueDate)}
            </div>
          )}
          <div>
            <span className="font-medium">Created:</span> {formatDateTime(task.createdAt)}
          </div>
        </div>
      </div>

      {/* File Attachments and Comments - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File Attachments Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Attachments ({task.attachments?.length || 0})
            </h2>
          </div>

          <div className="mb-4">
            <FileUpload
              taskId={task.id}
              organizationSlug={slug!}
              onUploadSuccess={() => {
                refetch();
              }}
              onUploadError={(error) => {
                console.error('Upload error:', error);
                // TODO: Show error toast
              }}
            />
          </div>

        <FileDisplay
          attachments={task.attachments || []}
          onDownload={(attachment) => {
            // Create a temporary download link
            const link = document.createElement('a');
            link.href = `/media/${attachment.name}`; // This would need to be the actual file URL
            link.download = attachment.name;
            link.click();
          }}
          showActions={true}
          organizationSlug={slug}
          onDeleteSuccess={() => {
            refetch();
          }}
        />
        </div>

        {/* Comments Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Comments ({task.comments?.length || 0})
            </h2>
            <button
              onClick={() => setShowCommentForm(!showCommentForm)}
              className="btn-primary text-sm px-3 py-1"
              aria-label={showCommentForm ? 'Cancel adding comment' : 'Add new comment'}
            >
              {showCommentForm ? 'Cancel' : 'Add Comment'}
            </button>
          </div>

          {showCommentForm && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <CommentForm
                taskId={task.id}
                organizationSlug={slug!}
                onSuccess={handleCommentSuccess}
              />
            </div>
          )}

          <CommentList comments={task.comments || []} loading={loading} />
        </div>
      </div>
    </div>
  );
};


