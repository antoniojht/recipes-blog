'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DocumentTextIcon,
  HeartIcon,
  EyeIcon,
  UsersIcon,
  PlusIcon,
  PencilSquareIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { Button, LoadingPage } from '@/components/ui';
import { BlogCard } from '@/components/blog';
import { useAuth } from '@/contexts/AuthContext';
import { blogApi } from '@/lib/api';
import { Blog } from '@/types';
import { formatNumber, getStatusLabel, getStatusColor } from '@/lib/utils';

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentBlogs, setRecentBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecentBlogs();
  }, []);

  const fetchRecentBlogs = async () => {
    try {
      const response = await blogApi.getMyBlogs({ limit: 3 });
      setRecentBlogs(response.data.blogs);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            ¡Hola, {user?.profile.displayName || user?.username}!
          </h1>
          <p className="text-gray-600 mt-1">
            Bienvenido a tu panel de control
          </p>
        </div>
        <Link href="/blogs/new">
          <Button leftIcon={<PlusIcon className="h-4 w-4" />}>
            Nueva Receta
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <DocumentTextIcon className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(user?.stats.blogsCount || 0)}
              </p>
              <p className="text-sm text-gray-500">Recetas</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 rounded-lg">
              <HeartIcon className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(user?.stats.followersCount || 0)}
              </p>
              <p className="text-sm text-gray-500">Seguidores</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <UsersIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(user?.stats.followingCount || 0)}
              </p>
              <p className="text-sm text-gray-500">Siguiendo</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <EyeIcon className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(
                  recentBlogs.reduce((acc, blog) => acc + blog.stats.views, 0)
                )}
              </p>
              <p className="text-sm text-gray-500">Visitas totales</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link href="/blogs/new" className="card p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg group-hover:bg-primary-200 transition-colors">
              <PlusIcon className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Nueva Receta</h3>
              <p className="text-sm text-gray-500">Comparte una nueva receta</p>
            </div>
          </div>
        </Link>

        <Link href="/blogs/my" className="card p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
              <PencilSquareIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Mis Recetas</h3>
              <p className="text-sm text-gray-500">Gestiona tus publicaciones</p>
            </div>
          </div>
        </Link>

        <Link href="/favorites" className="card p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors">
              <HeartIcon className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Favoritos</h3>
              <p className="text-sm text-gray-500">Recetas guardadas</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Blogs */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Mis Recetas Recientes</h2>
          <Link
            href="/blogs/my"
            className="text-primary-600 hover:text-primary-700 font-medium text-sm"
          >
            Ver todas
          </Link>
        </div>

        {recentBlogs.length === 0 ? (
          <div className="card p-8 text-center">
            <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tienes recetas aún
            </h3>
            <p className="text-gray-500 mb-4">
              ¡Empieza compartiendo tu primera receta!
            </p>
            <Link href="/blogs/new">
              <Button>Crear Receta</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentBlogs.map((blog) => (
              <div key={blog._id} className="card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        blog.status === 'published'
                          ? 'bg-green-500'
                          : blog.status === 'pending'
                          ? 'bg-yellow-500'
                          : blog.status === 'rejected'
                          ? 'bg-red-500'
                          : 'bg-gray-400'
                      }`}
                    />
                    <div>
                      <Link
                        href={blog.status === 'published' ? `/blogs/${blog.slug}` : `/blogs/edit/${blog._id}`}
                        className="font-medium text-gray-900 hover:text-primary-600"
                      >
                        {blog.title}
                      </Link>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className={getStatusColor(blog.status)}>
                          {getStatusLabel(blog.status)}
                        </span>
                        <span className="flex items-center gap-1">
                          <EyeIcon className="h-4 w-4" />
                          {formatNumber(blog.stats.views)}
                        </span>
                        <span className="flex items-center gap-1">
                          <HeartIcon className="h-4 w-4" />
                          {formatNumber(blog.stats.likes)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link href={`/blogs/edit/${blog._id}`}>
                    <Button variant="ghost" size="sm">
                      Editar
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
