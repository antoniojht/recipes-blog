'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { LoadingPage, Pagination } from '@/components/ui';
import { BlogGrid } from '@/components/blog';
import { blogApi, categoryApi } from '@/lib/api';
import { Category, Blog, Pagination as PaginationType } from '@/types';

export default function CategoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState<Category | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    if (params.slug) {
      fetchData(params.slug as string, page);
    }
  }, [params.slug, page]);

  const fetchData = async (slug: string, currentPage: number) => {
    setIsLoading(true);
    try {
      const [categoryRes, blogsRes] = await Promise.all([
        categoryApi.getCategoryBySlug(slug),
        blogApi.getBlogs({ category: slug, page: currentPage }),
      ]);
      setCategory(categoryRes.data.category);
      setBlogs(blogsRes.data.blogs);
      setPagination(blogsRes.data.pagination);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    router.push(`/categories/${params.slug}?page=${newPage}`);
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Categoría no encontrada</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <span className="text-5xl">{getCategoryEmoji(category.slug)}</span>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
            {category.description && (
              <p className="text-gray-600 mt-1">{category.description}</p>
            )}
          </div>
        </div>
        <p className="text-gray-500">
          {category.blogsCount} recetas en esta categoría
        </p>
      </div>

      <BlogGrid
        blogs={blogs}
        emptyTitle="Sin recetas"
        emptyDescription="Aún no hay recetas en esta categoría"
      />

      {pagination && pagination.pages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

function getCategoryEmoji(slug: string): string {
  const emojis: Record<string, string> = {
    postres: '🍰',
    desayunos: '🥞',
    ensaladas: '🥗',
    sopas: '🍲',
    carnes: '🥩',
    pescados: '🐟',
    pastas: '🍝',
    vegetariano: '🥬',
    bebidas: '🥤',
    panaderia: '🥖',
  };
  return emojis[slug] || '🍽️';
}
