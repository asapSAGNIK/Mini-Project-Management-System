import React from 'react';
import { TaskComment } from '../types';
import { formatDateTime } from '../utils/formatDate';

interface CommentListProps {
  comments: TaskComment[];
  loading?: boolean;
}

export const CommentList: React.FC<CommentListProps> = ({ comments, loading }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-200 h-4 w-1/4 rounded mb-2"></div>
            <div className="bg-gray-200 h-3 w-3/4 rounded mb-1"></div>
            <div className="bg-gray-200 h-3 w-1/2 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <p>No comments yet. Be the first to comment!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" role="list" aria-label="Task comments">
      {comments.map((comment) => (
        <div key={comment.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200" role="listitem">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div 
                className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium"
                aria-label={`Avatar for ${comment.authorEmail}`}
              >
                {comment.authorEmail.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-gray-900">{comment.authorEmail}</p>
                <p className="text-sm text-gray-500" aria-label={`Comment posted on ${formatDateTime(comment.createdAt)}`}>
                  {formatDateTime(comment.createdAt)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="text-gray-700 whitespace-pre-wrap" aria-label="Comment content">
            {comment.content}
          </div>
        </div>
      ))}
    </div>
  );
};
