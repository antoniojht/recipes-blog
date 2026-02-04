'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { MagnifyingGlassIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';
import { Input, Select, Button, LoadingPage, Pagination } from '@/components/ui';
import { adminApi } from '@/lib/api';
import { Blog, Pagination as PaginationType } from '@/types';
import { formatRelativeTime, getStatusLabel, getStatusColor, formatNumber } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminBlogsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const status = searchParams.get('status') || '';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    fetchBlogs();
  }, [searchParams]);

  const fetchBlogs = async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { page };
      if (status) params.status = status;
      if (searchParams.get('search')) params.search = searchParams.get('search') || '';

      const response = await adminApi.getAllBlogs(params);
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (search) {
      params.set('search', search);
    } else {
      params.delete('search');
    }
    params.set('page', '1');
    router.push(`/admin/blogs?${params.toString()}`);
  };

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('status', value);
    } else {
      params.delete('status');
    }
    params.set('page', '1');
    router.push(`/admin/blogs?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/admin/blogs?${params.toString()}`);
  };

  const handleDelete = async (blogId: string) => {
    if (!confirm('¿Estás seguro de eliminar este blog?')) return;

    try {
      await adminApi.deleteBlog(blogId);
      setBlogs(blogs.filter((b) => b._id !== blogId));
      toast.success('Blog eliminado');
    } catch (error) {
      toast.error('Error al eliminar blog');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Gestión de Blogs</h1>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar blogs..."
                className="pl-10"
              />
            </div>
            <Button type="submit">Buscar</Button>
          </form>
          <Select
            value={status}
            onChange={(e) => handleFilterChange(e.target.value)}
            options={[
              { value: '', label: 'Todos los estados' },
              { value: 'draft', label: 'Borrador' },
              { value: 'pending', label: 'Pendiente' },
              { value: 'published', label: 'Publicado' },
              { value: 'rejected', label: 'Rechazado' },
            ]}
            className="w-48"
          />
        </div>
      </div>

      {/* Blogs Table */}
      {isLoading ? (
        <LoadingPage />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Blog
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Autor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Stats
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {blogs.map((blog) => (
                <tr key={blog._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900 truncate max-w-[250px]">
                      {blog.title}
                    </p>
                    {blog.category && (
                      <p className="text-sm text-gray-500">{blog.category.name}</p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    @{blog.author?.username}
                  </td>
                  <td className="px-6 py-4">
                    <span className={getStatusColor(blog.status)}>
                      {getStatusLabel(blog.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <p>{formatNumber(blog.stats.views)} views</p>
                    <p>{formatNumber(blog.stats.likes)} likes</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatRelativeTime(blog.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {blog.status === 'published' && (
                        <Link href={`/blogs/${blog.slug}`} target="_blank">
                          <Button variant="ghost" size="sm">
                            <EyeIcon className="h-4 w-4" />
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(blog._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagination && pagination.pages > 1 && (
            <div className="p-4 border-t border-gray-200">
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
