'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BellIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  UserPlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { Avatar, Button, LoadingPage, Pagination, EmptyState } from '@/components/ui';
import { notificationApi } from '@/lib/api';
import { Notification, Pagination as PaginationType } from '@/types';
import { formatRelativeTime, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const notificationIcons: Record<string, React.ReactNode> = {
  new_follower: <UserPlusIcon className="h-5 w-5 text-blue-500" />,
  blog_like: <HeartIcon className="h-5 w-5 text-red-500" />,
  blog_comment: <ChatBubbleLeftIcon className="h-5 w-5 text-green-500" />,
  comment_reply: <ChatBubbleLeftIcon className="h-5 w-5 text-purple-500" />,
  blog_approved: <CheckCircleIcon className="h-5 w-5 text-green-500" />,
  blog_rejected: <XCircleIcon className="h-5 w-5 text-red-500" />,
  new_blog_from_following: <DocumentTextIcon className="h-5 w-5 text-primary-500" />,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await notificationApi.getNotifications({ page });
      setNotifications(response.data.notifications);
      setPagination(response.data.pagination);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success('Todas las notificaciones marcadas como leídas');
    } catch (error) {
      toast.error('Error al marcar notificaciones');
    }
  };

  const handlePageChange = (page: number) => {
    fetchNotifications(page);
  };

  const getNotificationLink = (notification: Notification): string => {
    switch (notification.type) {
      case 'new_follower':
        return notification.sender
          ? `/users/${notification.sender.username}`
          : '#';
      case 'blog_like':
      case 'blog_comment':
      case 'comment_reply':
      case 'blog_approved':
      case 'new_blog_from_following':
        return notification.relatedBlog
          ? `/blogs/${notification.relatedBlog.slug}`
          : '#';
      case 'blog_rejected':
        return '/blogs/my?status=rejected';
      default:
        return '#';
    }
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notificaciones</h1>
          {unreadCount > 0 && (
            <p className="text-gray-600 mt-1">
              {unreadCount} sin leer
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={handleMarkAllAsRead}>
            Marcar todas como leídas
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<BellIcon className="h-12 w-12" />}
          title="No tienes notificaciones"
          description="Te avisaremos cuando tengas nuevas interacciones"
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Link
              key={notification._id}
              href={getNotificationLink(notification)}
              onClick={() => !notification.read && handleMarkAsRead(notification._id)}
              className={cn(
                'card p-4 flex items-start gap-4 hover:bg-gray-50 transition-colors',
                !notification.read && 'bg-primary-50 border-primary-200'
              )}
            >
              <div className="flex-shrink-0">
                {notification.sender ? (
                  <Avatar
                    src={notification.sender.profile?.avatar}
                    name={notification.sender.profile?.displayName || notification.sender.username}
                    size="sm"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    {notificationIcons[notification.type]}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900">{notification.message}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatRelativeTime(notification.createdAt)}
                </p>
              </div>
              {!notification.read && (
                <div className="w-2 h-2 rounded-full bg-primary-600 flex-shrink-0 mt-2" />
              )}
            </Link>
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
