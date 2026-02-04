'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline';
import { Button, LoadingPage, Pagination, EmptyState, Modal, Textarea } from '@/components/ui';
import { adminApi } from '@/lib/api';
import { Blog, Pagination as PaginationType } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function PendingBlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPendingBlogs();
  }, []);

  const fetchPendingBlogs = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await adminApi.getPendingBlogs(page);
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching pending blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (blogId: string) => {
    setIsSubmitting(true);
    try {
      await adminApi.approveBlog(blogId);
      setBlogs(blogs.filter((b) => b._id !== blogId));
      toast.success('Blog aprobado y publicado');
    } catch (error) {
      toast.error('Error al aprobar blog');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!selectedBlog) return;

    setIsSubmitting(true);
    try {
      await adminApi.rejectBlog(selectedBlog._id, rejectReason);
      setBlogs(blogs.filter((b) => b._id !== selectedBlog._id));
      setShowRejectModal(false);
      setSelectedBlog(null);
      setRejectReason('');
      toast.success('Blog rechazado');
    } catch (error) {
      toast.error('Error al rechazar blog');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openRejectModal = (blog: Blog) => {
    setSelectedBlog(blog);
    setShowRejectModal(true);
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Blogs Pendientes de Aprobación
      </h1>

      {blogs.length === 0 ? (
        <EmptyState
          title="No hay blogs pendientes"
          description="Todos los blogs han sido revisados"
        />
      ) : (
        <div className="space-y-6">
          {blogs.map((blog) => (
            <div
              key={blog._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
              <div className="flex">
                {/* Image */}
                <div className="w-48 h-36 bg-gray-100 flex-shrink-0">
                  {blog.featuredImage ? (
                    <Image
                      src={blog.featuredImage}
                      alt={blog.title}
                      width={192}
                      height={144}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-4xl">🍽️</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900 mb-1">
                        {blog.title}
                      </h2>
                      <p className="text-sm text-gray-500 mb-2">
                        por @{blog.author?.username} •{' '}
                        {formatRelativeTime(blog.createdAt)}
                      </p>
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {blog.excerpt}
                      </p>
                      {blog.category && (
                        <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          {blog.category.name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Link href={`/blogs/${blog.slug}`} target="_blank">
                        <Button variant="ghost" size="sm">
                          <EyeIcon className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleApprove(blog._id)}
                        disabled={isSubmitting}
                        className="text-green-600 border-green-600 hover:bg-green-50"
                      >
                        <CheckIcon className="h-4 w-4 mr-1" />
                        Aprobar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openRejectModal(blog)}
                        disabled={isSubmitting}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <XMarkIcon className="h-4 w-4 mr-1" />
                        Rechazar
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {pagination && pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={fetchPendingBlogs}
            />
          )}
        </div>
      )}

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setSelectedBlog(null);
          setRejectReason('');
        }}
        title="Rechazar Blog"
        description="Por favor, indica la razón del rechazo para que el autor pueda mejorar su contenido."
      >
        <div className="space-y-4">
          <Textarea
            label="Razón del rechazo"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Ej: El contenido no cumple con las normas de la comunidad..."
            className="min-h-[100px]"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setShowRejectModal(false);
                setSelectedBlog(null);
                setRejectReason('');
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={handleReject}
              isLoading={isSubmitting}
            >
              Rechazar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
