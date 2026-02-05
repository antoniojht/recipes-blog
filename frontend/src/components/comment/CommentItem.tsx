'use client';

import React from 'react';
import { Avatar } from '@/components/ui';
import { Comment } from '@/types';
import { formatRelativeTime } from '@/lib/utils';

interface CommentItemProps {
  comment: Comment;
  onLike: (id: string) => void;
  onDelete: (id: string) => void;
  onReply: () => void;
  currentUserId?: string;
  isAdmin?: boolean;
}

export function CommentItem({
  comment,
  onLike,
  onDelete,
  onReply,
  currentUserId,
  isAdmin,
}: CommentItemProps) {
  const canDelete = currentUserId === comment.author?.id || isAdmin;

  return (
    <div className="flex gap-3">
      <Avatar
        src={comment.author?.profile?.avatar}
        name={comment.author?.profile?.displayName || comment.author?.username}
        size="sm"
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
          <button onClick={onReply} className="text-gray-500 hover:text-primary-600">
            Responder
          </button>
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

interface ReplyItemProps {
  comment: Comment;
  onLike: (id: string) => void;
  onDelete: (id: string) => void;
  currentUserId?: string;
  isAdmin?: boolean;
}

export function ReplyItem({
  comment,
  onLike,
  onDelete,
  currentUserId,
  isAdmin,
}: ReplyItemProps) {
  const canDelete = currentUserId === comment.author?.id || isAdmin;

  return (
    <div className="flex gap-3">
      <Avatar
        src={comment.author?.profile?.avatar}
        name={comment.author?.profile?.displayName || comment.author?.username}
        size="xs"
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
