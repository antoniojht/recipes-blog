'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  UsersIcon,
  DocumentTextIcon,
  ClockIcon,
  FlagIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { LoadingPage } from '@/components/ui';
import { adminApi } from '@/lib/api';
import { formatRelativeTime, formatNumber } from '@/lib/utils';

interface DashboardStats {
  totalUsers: number;
  totalBlogs: number;
  publishedBlogs: number;
  pendingBlogs: number;
  totalComments: number;
  pendingReports: number;
}

interface RecentUser {
  _id: string;
  username: string;
  email: string;
  profile: { displayName?: string };
  createdAt: string;
}

interface RecentBlog {
  _id: string;
  title: string;
  status: string;
  author: { username: string };
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentBlogs, setRecentBlogs] = useState<RecentBlog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await adminApi.getDashboard();
      setStats(response.data.stats);
      setRecentUsers(response.data.recentUsers);
      setRecentBlogs(response.data.recentBlogs);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Usuarios"
          value={formatNumber(stats?.totalUsers || 0)}
          icon={UsersIcon}
          color="blue"
          href="/admin/users"
        />
        <StatCard
          title="Blogs Publicados"
          value={formatNumber(stats?.publishedBlogs || 0)}
          icon={CheckCircleIcon}
          color="green"
          href="/admin/blogs"
        />
        <StatCard
          title="Pendientes de Aprobar"
          value={formatNumber(stats?.pendingBlogs || 0)}
          icon={ClockIcon}
          color="yellow"
          href="/admin/blogs/pending"
        />
        <StatCard
          title="Total de Blogs"
          value={formatNumber(stats?.totalBlogs || 0)}
          icon={DocumentTextIcon}
          color="purple"
          href="/admin/blogs"
        />
        <StatCard
          title="Comentarios"
          value={formatNumber(stats?.totalComments || 0)}
          icon={ChatBubbleLeftRightIcon}
          color="indigo"
        />
        <StatCard
          title="Reportes Pendientes"
          value={formatNumber(stats?.pendingReports || 0)}
          icon={FlagIcon}
          color="red"
          href="/admin/reports"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Users */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Usuarios Recientes
            </h2>
            <Link
              href="/admin/users"
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Ver todos
            </Link>
          </div>
          <div className="space-y-4">
            {recentUsers.map((user) => (
              <div key={user._id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    {user.profile.displayName || user.username}
                  </p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
                <p className="text-sm text-gray-400">
                  {formatRelativeTime(user.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Blogs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Blogs Recientes
            </h2>
            <Link
              href="/admin/blogs"
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Ver todos
            </Link>
          </div>
          <div className="space-y-4">
            {recentBlogs.map((blog) => (
              <div key={blog._id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 truncate max-w-[200px]">
                    {blog.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    por @{blog.author.username}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      blog.status === 'published'
                        ? 'bg-green-100 text-green-700'
                        : blog.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {blog.status}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatRelativeTime(blog.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'yellow' | 'purple' | 'indigo' | 'red';
  href?: string;
}

const colors = {
  blue: 'bg-blue-100 text-blue-600',
  green: 'bg-green-100 text-green-600',
  yellow: 'bg-yellow-100 text-yellow-600',
  purple: 'bg-purple-100 text-purple-600',
  indigo: 'bg-indigo-100 text-indigo-600',
  red: 'bg-red-100 text-red-600',
};

function StatCard({ title, value, icon: Icon, color, href }: StatCardProps) {
  const content = (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{title}</p>
        </div>
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
