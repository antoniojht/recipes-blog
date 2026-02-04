'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline';
import { Select, Button, LoadingPage, Pagination, EmptyState, Avatar } from '@/components/ui';
import { adminApi } from '@/lib/api';
import { Report, Pagination as PaginationType } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import toast from 'react-hot-toast';

const reasonLabels: Record<string, string> = {
  spam: 'Spam',
  inappropriate: 'Contenido inapropiado',
  harassment: 'Acoso',
  copyright: 'Derechos de autor',
  other: 'Otro',
};

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  reviewed: 'Revisado',
  resolved: 'Resuelto',
  dismissed: 'Descartado',
};

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  reviewed: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800',
  dismissed: 'bg-gray-100 text-gray-800',
};

export default function AdminReportsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [reports, setReports] = useState<Report[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const status = searchParams.get('status') || '';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    fetchReports();
  }, [searchParams]);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { page };
      if (status) params.status = status;

      const response = await adminApi.getReports(params);
      setReports(response.data.reports);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('status', value);
    } else {
      params.delete('status');
    }
    params.set('page', '1');
    router.push(`/admin/reports?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/admin/reports?${params.toString()}`);
  };

  const handleUpdateStatus = async (reportId: string, newStatus: string) => {
    try {
      await adminApi.updateReport(reportId, { status: newStatus });
      setReports(
        reports.map((r) =>
          r._id === reportId ? { ...r, status: newStatus as Report['status'] } : r
        )
      );
      toast.success('Reporte actualizado');
    } catch (error) {
      toast.error('Error al actualizar reporte');
    }
  };

  const getTargetLink = (report: Report): string | null => {
    if (report.targetBlog) return `/blogs/${report.targetBlog.slug}`;
    if (report.targetUser) return `/users/${report.targetUser.username}`;
    return null;
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Reportes</h1>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex gap-4">
          <Select
            value={status}
            onChange={(e) => handleFilterChange(e.target.value)}
            options={[
              { value: '', label: 'Todos los estados' },
              { value: 'pending', label: 'Pendiente' },
              { value: 'reviewed', label: 'Revisado' },
              { value: 'resolved', label: 'Resuelto' },
              { value: 'dismissed', label: 'Descartado' },
            ]}
            className="w-48"
          />
        </div>
      </div>

      {/* Reports */}
      {reports.length === 0 ? (
        <EmptyState
          title="No hay reportes"
          description={status ? `No hay reportes con estado "${statusLabels[status]}"` : 'No hay reportes para mostrar'}
        />
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[report.status]}`}>
                      {statusLabels[report.status]}
                    </span>
                    <span className="text-sm text-gray-500">
                      {report.targetType === 'blog' ? '📄 Blog' : report.targetType === 'comment' ? '💬 Comentario' : '👤 Usuario'}
                    </span>
                    <span className="text-sm text-gray-400">
                      {formatRelativeTime(report.createdAt)}
                    </span>
                  </div>

                  <div className="mb-4">
                    <p className="font-medium text-gray-900 mb-1">
                      Razón: {reasonLabels[report.reason]}
                    </p>
                    {report.description && (
                      <p className="text-gray-600 text-sm">{report.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Reportado por:</span>
                      <Avatar
                        src={report.reporter?.profile?.avatar}
                        name={report.reporter?.username}
                        size="xs"
                      />
                      <span>@{report.reporter?.username}</span>
                    </div>

                    {report.targetBlog && (
                      <div>
                        <span className="text-gray-500">Blog:</span>{' '}
                        <Link
                          href={`/blogs/${report.targetBlog.slug}`}
                          target="_blank"
                          className="text-primary-600 hover:text-primary-700"
                        >
                          {report.targetBlog.title}
                        </Link>
                      </div>
                    )}

                    {report.targetUser && (
                      <div>
                        <span className="text-gray-500">Usuario:</span>{' '}
                        <Link
                          href={`/users/${report.targetUser.username}`}
                          target="_blank"
                          className="text-primary-600 hover:text-primary-700"
                        >
                          @{report.targetUser.username}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 ml-4">
                  {getTargetLink(report) && (
                    <Link href={getTargetLink(report)!} target="_blank">
                      <Button variant="ghost" size="sm">
                        <EyeIcon className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}

                  {report.status === 'pending' && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateStatus(report._id, 'resolved')}
                        className="text-green-600 border-green-600"
                      >
                        <CheckIcon className="h-4 w-4 mr-1" />
                        Resolver
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateStatus(report._id, 'dismissed')}
                        className="text-gray-600 border-gray-300"
                      >
                        <XMarkIcon className="h-4 w-4 mr-1" />
                        Descartar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {pagination && pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}
    </div>
  );
}
