import React, { useState } from 'react';
import { CommentInput } from '../types';
import { useAddTaskComment } from '../hooks/useTasks';

interface CommentFormProps {
  taskId: string;
  organizationSlug: string;
  onSuccess?: () => void;
}

export const CommentForm: React.FC<CommentFormProps> = ({ 
  taskId, 
  organizationSlug, 
  onSuccess 
}) => {
  const [content, setContent] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { add, loading, error } = useAddTaskComment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || !authorEmail.trim()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const input: CommentInput = {
        content: content.trim(),
        authorEmail: authorEmail.trim(),
        taskId,
      };

      const result = await add(organizationSlug, input);
      
      if (result?.success) {
        setContent('');
        setAuthorEmail('');
        onSuccess?.();
      } else {
        console.error('Error adding comment:', result?.errors);
      }
    } catch (err) {
      console.error('Error adding comment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" role="form" aria-label="Add comment form">
      <div>
        <label htmlFor="authorEmail" className="block text-sm font-medium text-gray-700 mb-1">
          Your Email
        </label>
        <input
          id="authorEmail"
          type="email"
          value={authorEmail}
          onChange={(e) => setAuthorEmail(e.target.value)}
          className="input-field"
          placeholder="Enter your email"
          required
          disabled={loading || isSubmitting}
          aria-describedby="email-help"
        />
        <div id="email-help" className="sr-only">Enter your email address for this comment</div>
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
          Comment
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="input-field"
          rows={3}
          placeholder="Write your comment..."
          required
          disabled={loading || isSubmitting}
          aria-describedby="content-help"
        />
        <div id="content-help" className="sr-only">Enter your comment text</div>
      </div>

      {error && (
        <div className="text-red-600 text-sm" role="alert" aria-live="polite">
          Error adding comment: {error.message}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!content.trim() || !authorEmail.trim() || loading || isSubmitting}
          className="btn-primary"
          aria-describedby={error ? "error-message" : undefined}
        >
          {loading || isSubmitting ? 'Adding...' : 'Add Comment'}
        </button>
      </div>
    </form>
  );
};
