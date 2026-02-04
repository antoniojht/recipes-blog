'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import { Button, LoadingPage, Pagination, EmptyState } from '@/components/ui';
import { blogApi } from '@/lib/api';
import { Blog, Pagination as PaginationType } from '@/types';
import {
  formatRelativeTime,
  formatNumber,
  getStatusLabel,
  getStatusColor,
} from '@/lib/utils';
import toast from 'react-hot-toast';

export default function MyBlogsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const status = searchParams.get('status') || '';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    fetchBlogs();
  }, [status, page]);

  const fetchBlogs = async () => {
    setIsLoading(true);
    try {
      const params: Record<string, unknown> = { page };
      if (status) params.status = status;

      const response = await blogApi.getMyBlogs(params);
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta receta?')) return;

    try {
      await blogApi.deleteBlog(id);
      setBlogs(blogs.filter((b) => b._id !== id));
      toast.success('Receta eliminada');
    } catch (error) {
      toast.error('Error al eliminar la receta');
    }
  };

  const handleFilterChange = (newStatus: string) => {
    const params = new URLSearchParams();
    if (newStatus) params.set('status', newStatus);
    params.set('page', '1');
    router.push(`/blogs/my?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/blogs/my?${params.toString()}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Recetas</h1>
          <p className="text-gray-600 mt-1">Gestiona tus publicaciones</p>
        </div>
        <Link href="/blogs/new">
          <Button leftIcon={<PlusIcon className="h-4 w-4" />}>
            Nueva Receta
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { value: '', label: 'Todas' },
          { value: 'draft', label: 'Borradores' },
          { value: 'pending', label: 'Pendientes' },
          { value: 'published', label: 'Publicadas' },
          { value: 'rejected', label: 'Rechazadas' },
        ].map((filter) => (
          <button
            key={filter.value}
            onClick={() => handleFilterChange(filter.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
              status === filter.value
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingPage />
      ) : blogs.length === 0 ? (
        <EmptyState
          title="No tienes recetas"
          description={
            status
              ? `No tienes recetas con estado "${getStatusLabel(status)}"`
              : 'Crea tu primera receta y compártela con la comunidad'
          }
          action={
            <Link href="/blogs/new">
              <Button>Crear Receta</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {blogs.map((blog) => (
            <div key={blog._id} className="card p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={getStatusColor(blog.status)}>
                      {getStatusLabel(blog.status)}
                    </span>
                    {blog.category && (
                      <span className="text-sm text-gray-500">
                        {blog.category.name}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    {blog.title}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Creado {formatRelativeTime(blog.createdAt)}
                    {blog.publishedAt &&
                      ` • Publicado ${formatRelativeTime(blog.publishedAt)}`}
                  </p>
                  {blog.rejectionReason && (
                    <p className="text-sm text-red-600 mt-2">
                      Razón del rechazo: {blog.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <EyeIcon className="h-4 w-4" />
                      {formatNumber(blog.stats.views)}
                    </span>
                    <span className="flex items-center gap-1">
                      <HeartIcon className="h-4 w-4" />
                      {formatNumber(blog.stats.likes)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {blog.status === 'published' && (
                      <Link href={`/blogs/${blog.slug}`}>
                        <Button variant="ghost" size="sm">
                          <EyeIcon className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    <Link href={`/blogs/edit/${blog._id}`}>
                      <Button variant="ghost" size="sm">
                        <PencilIcon className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(blog._id)}
                    >
                      <TrashIcon className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}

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
      )}
    </div>
  );
}
