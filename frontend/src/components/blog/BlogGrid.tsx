'use client';

import React from 'react';
import { BlogCard } from './BlogCard';
import { EmptyState } from '@/components/ui';
import { Blog } from '@/types';
import { DocumentTextIcon } from '@heroicons/react/24/outline';

interface BlogGridProps {
  blogs: Blog[];
  onLike?: (id: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  showAuthor?: boolean;
}

export function BlogGrid({
  blogs,
  onLike,
  emptyTitle = 'No hay recetas',
  emptyDescription = 'Aún no hay recetas para mostrar.',
  showAuthor = true,
}: BlogGridProps) {
  if (blogs.length === 0) {
    return (
      <EmptyState
        icon={<DocumentTextIcon className="h-12 w-12" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {blogs.map((blog) => (
        <BlogCard
          key={blog._id}
          blog={blog}
          onLike={onLike}
          showAuthor={showAuthor}
        />
      ))}
    </div>
  );
}
