'use client';

import React from 'react';
import {
  HeartIcon,
  BookmarkIcon,
  ShareIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon,
  BookmarkIcon as BookmarkSolidIcon,
} from '@heroicons/react/24/solid';
import { formatNumber } from '@/lib/utils';
import toast from 'react-hot-toast';

interface BlogActionsProps {
  hasLiked: boolean;
  hasFavorited: boolean;
  likesCount: number;
  onLike: () => void;
  onFavorite: () => void;
}

export function BlogActions({
  hasLiked,
  hasFavorited,
  likesCount,
  onLike,
  onFavorite,
}: BlogActionsProps) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Enlace copiado al portapapeles');
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onLike}
        className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100"
      >
        {hasLiked ? (
          <HeartSolidIcon className="h-5 w-5 text-red-500" />
        ) : (
          <HeartIcon className="h-5 w-5 text-gray-600" />
        )}
        <span className="text-sm">{formatNumber(likesCount)}</span>
      </button>
      <button
        onClick={onFavorite}
        className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100"
      >
        {hasFavorited ? (
          <BookmarkSolidIcon className="h-5 w-5 text-primary-600" />
        ) : (
          <BookmarkIcon className="h-5 w-5 text-gray-600" />
        )}
      </button>
      <button
        onClick={handleShare}
        className="p-2 rounded-lg hover:bg-gray-100"
      >
        <ShareIcon className="h-5 w-5 text-gray-600" />
      </button>
      <button
        onClick={() => window.print()}
        className="p-2 rounded-lg hover:bg-gray-100"
      >
        <PrinterIcon className="h-5 w-5 text-gray-600" />
      </button>
    </div>
  );
}
