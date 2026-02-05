'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ClockIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Avatar } from '@/components/ui';
import { Blog } from '@/types';
import {
  formatRelativeTime,
  formatTime,
  getDifficultyLabel,
  getDifficultyColor,
  formatNumber,
} from '@/lib/utils';

interface BlogCardProps {
  blog: Blog;
  onLike?: (id: string) => void;
  showAuthor?: boolean;
}

export const BlogCard = React.memo(function BlogCard({ blog, onLike, showAuthor = true }: BlogCardProps) {
  const totalTime = (blog.recipe?.prepTime || 0) + (blog.recipe?.cookTime || 0);

  return (
    <article className="card overflow-hidden hover:shadow-md transition-shadow">
      <Link href={`/blogs/${blog.slug}`}>
        <div className="relative aspect-[16/10] bg-gray-100">
          {blog.featuredImage ? (
            <Image
              src={blog.featuredImage}
              alt={blog.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-primary-50">
              <span className="text-6xl">🍽️</span>
            </div>
          )}
          {blog.recipe?.difficulty && (
            <span
              className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                blog.recipe.difficulty
              )}`}
            >
              {getDifficultyLabel(blog.recipe.difficulty)}
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        {/* Category & Time */}
        <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
          {blog.category && (
            <Link
              href={`/categories/${blog.category.slug}`}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              {blog.category.name}
            </Link>
          )}
          {totalTime > 0 && (
            <div className="flex items-center gap-1">
              <ClockIcon className="h-4 w-4" />
              <span>{formatTime(totalTime)}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <Link href={`/blogs/${blog.slug}`}>
          <h2 className="text-lg font-semibold text-gray-900 hover:text-primary-600 line-clamp-2 mb-2">
            {blog.title}
          </h2>
        </Link>

        {/* Excerpt */}
        <p className="text-gray-600 text-sm line-clamp-2 mb-4">{blog.excerpt}</p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          {showAuthor && blog.author && (
            <Link
              href={`/users/${blog.author.username}`}
              className="flex items-center gap-2 hover:opacity-80"
            >
              <Avatar
                src={blog.author.profile?.avatar}
                name={blog.author.profile?.displayName || blog.author.username}
                size="xs"
              />
              <span className="text-sm text-gray-600">
                {blog.author.profile?.displayName || blog.author.username}
              </span>
            </Link>
          )}

          <div className="flex items-center gap-4 text-gray-500">
            <button
              onClick={(e) => {
                e.preventDefault();
                onLike?.(blog._id);
              }}
              className="flex items-center gap-1 hover:text-red-500"
            >
              {blog.hasLiked ? (
                <HeartSolidIcon className="h-4 w-4 text-red-500" />
              ) : (
                <HeartIcon className="h-4 w-4" />
              )}
              <span className="text-xs">{formatNumber(blog.stats.likes)}</span>
            </button>

            <div className="flex items-center gap-1">
              <ChatBubbleLeftIcon className="h-4 w-4" />
              <span className="text-xs">{formatNumber(blog.stats.comments)}</span>
            </div>

            <div className="flex items-center gap-1">
              <EyeIcon className="h-4 w-4" />
              <span className="text-xs">{formatNumber(blog.stats.views)}</span>
            </div>
          </div>
        </div>

        {/* Date */}
        <p className="text-xs text-gray-400 mt-2">
          {formatRelativeTime(blog.publishedAt || blog.createdAt)}
        </p>
      </div>
    </article>
  );
});
