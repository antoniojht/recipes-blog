'use client';

import React, { useEffect, useState } from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { LoadingPage, Pagination, EmptyState, Button } from '@/components/ui';
import { BlogGrid } from '@/components/blog';
import { blogApi } from '@/lib/api';
import { Blog, Pagination as PaginationType } from '@/types';
import Link from 'next/link';

export default function FavoritesPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await blogApi.getFavorites(page);
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    fetchFavorites(page);
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mis Favoritos</h1>
        <p className="text-gray-600 mt-1">
          Tus recetas guardadas para cocinar después
        </p>
      </div>

      {blogs.length === 0 ? (
        <EmptyState
          icon={<HeartIcon className="h-12 w-12" />}
          title="No tienes favoritos"
          description="Guarda recetas que te gusten para encontrarlas fácilmente"
          action={
            <Link href="/blogs">
              <Button>Explorar Recetas</Button>
            </Link>
          }
        />
      ) : (
        <>
          <BlogGrid blogs={blogs} />
          {pagination && pagination.pages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
