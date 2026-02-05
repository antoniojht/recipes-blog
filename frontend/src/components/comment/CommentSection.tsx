'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { Avatar, Button, EmptyState, LoadingSpinner } from '@/components/ui';
import { commentApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Comment } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import toast from 'react-hot-toast';

interface CommentSectionProps {
  blogId: string;
}

export function CommentSection({ blogId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    fetchComments(controller.signal);
    return () => controller.abort();
  }, [blogId]);

  const fetchComments = async (signal: AbortSignal) => {
    try {
      const response = await commentApi.getComments(blogId, 1, signal);
      setComments(response.data.comments);
    } catch (error) {
      if (error instanceof Error && error.name === 'CancelError') return;
      console.error('Error fetching comments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await commentApi.createComment(blogId, newComment);
      setComments([response.data.comment, ...comments]);
      setNewComment('');
      toast.success('Comentario añadido');
    } catch (error) {
      toast.error('Error al añadir comentario');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReply = async (commentId: string) => {
    if (!replyContent.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await commentApi.replyToComment(blogId, commentId, replyContent);
      setComments(
        comments.map((c) =>
          c._id === commentId
            ? {
                ...c,
                replies: [...(c.replies || []), response.data.comment],
                totalReplies: (c.totalReplies || 0) + 1,
              }
            : c
        )
      );
      setReplyContent('');
      setReplyingTo(null);
      toast.success('Respuesta añadida');
    } catch (error) {
      toast.error('Error al añadir respuesta');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    try {
      const response = await commentApi.likeComment(commentId);
      const liked = response.data.liked;
      setComments(
        comments.map((c) => {
          if (c._id === commentId) {
            return {
              ...c,
              hasLiked: liked,
              likes: liked ? c.likes + 1 : c.likes - 1,
            };
          }
          if (c.replies) {
            return {
              ...c,
              replies: c.replies.map((r) =>
                r._id === commentId
                  ? { ...r, hasLiked: liked, likes: liked ? r.likes + 1 : r.likes - 1 }
                  : r
              ),
            };
          }
          return c;
        })
      );
    } catch (error) {
      toast.error('Error al dar like');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('¿Estás seguro de eliminar este comentario?')) return;

    try {
      await commentApi.deleteComment(commentId);
      setComments(
        comments
          .filter((c) => c._id !== commentId)
          .map((c) => ({
            ...c,
            replies: c.replies?.filter((r) => r._id !== commentId),
          }))
      );
      toast.success('Comentario eliminado');
    } catch (error) {
      toast.error('Error al eliminar comentario');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold">
        Comentarios ({comments.length})
      </h3>

      {/* Comment Form */}
      <form onSubmit={handleSubmitComment} className="card p-4">
        <div className="flex gap-3">
          <Avatar
            src={user?.profile.avatar}
            name={user?.profile.displayName || user?.username || 'U'}
            size="sm"
          />
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={
                isAuthenticated
                  ? 'Escribe un comentario...'
                  : 'Inicia sesión para comentar'
              }
              className="input min-h-[80px] resize-none"
              disabled={!isAuthenticated}
            />
            <div className="mt-2 flex justify-end">
              <Button
                type="submit"
                disabled={!newComment.trim() || !isAuthenticated}
                isLoading={isSubmitting}
              >
                Comentar
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Comments List */}
      {comments.length === 0 ? (
        <EmptyState
          icon={<ChatBubbleLeftIcon className="h-10 w-10" />}
          title="Sin comentarios"
          description="Sé el primero en comentar esta receta"
        />
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment._id} className="card p-4">
              <CommentItem
                comment={comment}
                onLike={handleLikeComment}
                onDelete={handleDeleteComment}
                onReply={() => setReplyingTo(comment._id)}
                currentUserId={user?.id}
                isAdmin={user?.role === 'admin'}
              />

              {/* Replies */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="ml-10 mt-4 space-y-4 border-l-2 border-gray-100 pl-4">
                  {comment.replies.map((reply) => (
                    <CommentItem
                      key={reply._id}
                      comment={reply}
                      onLike={handleLikeComment}
                      onDelete={handleDeleteComment}
                      currentUserId={user?.id}
                      isAdmin={user?.role === 'admin'}
                      isReply
                    />
                  ))}
                </div>
              )}

              {/* Reply Form */}
              {replyingTo === comment._id && (
                <div className="ml-10 mt-4">
                  <div className="flex gap-3">
                    <Avatar
                      src={user?.profile.avatar}
                      name={user?.profile.displayName || user?.username || 'U'}
                      size="xs"
                    />
                    <div className="flex-1">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Escribe una respuesta..."
                        className="input min-h-[60px] resize-none text-sm"
                        autoFocus
                      />
                      <div className="mt-2 flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReplyingTo(null);
                            setReplyContent('');
                          }}
                        >
                          Cancelar
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSubmitReply(comment._id)}
                          disabled={!replyContent.trim()}
                          isLoading={isSubmitting}
                        >
                          Responder
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface CommentItemProps {
  comment: Comment;
  onLike: (id: string) => void;
  onDelete: (id: string) => void;
  onReply?: () => void;
  currentUserId?: string;
  isAdmin?: boolean;
  isReply?: boolean;
}

function CommentItem({
  comment,
  onLike,
  onDelete,
  onReply,
  currentUserId,
  isAdmin,
  isReply,
}: CommentItemProps) {
  const canDelete = currentUserId === comment.author?.id || isAdmin;

  return (
    <div className="flex gap-3">
      <Avatar
        src={comment.author?.profile?.avatar}
        name={comment.author?.profile?.displayName || comment.author?.username}
        size={isReply ? 'xs' : 'sm'}
      />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900">
            {comment.author?.profile?.displayName || comment.author?.username}
          </span>
          <span className="text-xs text-gray-500">
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>
        <p className="mt-1 text-gray-700">{comment.content}</p>
        <div className="mt-2 flex items-center gap-4 text-sm">
          <button
            onClick={() => onLike(comment._id)}
            className={`hover:text-primary-600 ${
              comment.hasLiked ? 'text-primary-600' : 'text-gray-500'
            }`}
          >
            {comment.likes} Me gusta
          </button>
          {!isReply && onReply && (
            <button onClick={onReply} className="text-gray-500 hover:text-primary-600">
              Responder
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(comment._id)}
              className="text-gray-500 hover:text-red-600"
            >
              Eliminar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
