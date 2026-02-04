'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MapPinIcon, LinkIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { Avatar, Button, LoadingPage, Pagination } from '@/components/ui';
import { BlogGrid } from '@/components/blog';
import { FollowButton } from '@/components/user';
import { userApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { User, Blog, Pagination as PaginationType } from '@/types';
import { formatDate, formatNumber } from '@/lib/utils';

export default function UserProfilePage() {
  const params = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'blogs' | 'followers' | 'following'>('blogs');

  useEffect(() => {
    if (params.username) {
      fetchUser(params.username as string);
    }
  }, [params.username]);

  const fetchUser = async (username: string) => {
    setIsLoading(true);
    try {
      const [userRes, blogsRes] = await Promise.all([
        userApi.getProfile(username),
        userApi.getUserBlogs(username),
      ]);
      setUser(userRes.data.user);
      setBlogs(blogsRes.data.blogs);
      setPagination(blogsRes.data.pagination);
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = async (page: number) => {
    if (!user) return;
    try {
      const response = await userApi.getUserBlogs(user.id, page);
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    }
  };

  const handleFollowChange = (isFollowing: boolean) => {
    if (!user) return;
    setUser({
      ...user,
      isFollowing,
      stats: {
        ...user.stats,
        followersCount: isFollowing
          ? user.stats.followersCount + 1
          : user.stats.followersCount - 1,
      },
    });
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Usuario no encontrado</h1>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === user.id;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="card p-8 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <Avatar
            src={user.profile.avatar}
            name={user.profile.displayName || user.username}
            size="xl"
            className="w-24 h-24"
          />
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {user.profile.displayName || user.username}
                </h1>
                <p className="text-gray-500">@{user.username}</p>
              </div>
              {isOwnProfile ? (
                <Button variant="outline" onClick={() => window.location.href = '/profile'}>
                  Editar Perfil
                </Button>
              ) : (
                <FollowButton
                  userId={user.id}
                  isFollowing={user.isFollowing || false}
                  onFollowChange={handleFollowChange}
                />
              )}
            </div>

            {user.profile.bio && (
              <p className="mt-4 text-gray-700">{user.profile.bio}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
              {user.profile.location && (
                <div className="flex items-center gap-1">
                  <MapPinIcon className="h-4 w-4" />
                  {user.profile.location}
                </div>
              )}
              {user.profile.socialLinks?.website && (
                <a
                  href={user.profile.socialLinks.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary-600 hover:text-primary-700"
                >
                  <LinkIcon className="h-4 w-4" />
                  Website
                </a>
              )}
              <div className="flex items-center gap-1">
                <CalendarIcon className="h-4 w-4" />
                Se unió en {formatDate(user.createdAt)}
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 mt-6">
              <button
                onClick={() => setActiveTab('blogs')}
                className="text-center"
              >
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(user.stats.blogsCount)}
                </p>
                <p className="text-sm text-gray-500">Recetas</p>
              </button>
              <button
                onClick={() => setActiveTab('followers')}
                className="text-center"
              >
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(user.stats.followersCount)}
                </p>
                <p className="text-sm text-gray-500">Seguidores</p>
              </button>
              <button
                onClick={() => setActiveTab('following')}
                className="text-center"
              >
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(user.stats.followingCount)}
                </p>
                <p className="text-sm text-gray-500">Siguiendo</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('blogs')}
            className={`pb-4 font-medium ${
              activeTab === 'blogs'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Recetas
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'blogs' && (
        <>
          <BlogGrid
            blogs={blogs}
            showAuthor={false}
            emptyTitle="Sin recetas"
            emptyDescription={
              isOwnProfile
                ? 'Aún no has publicado ninguna receta'
                : 'Este usuario aún no ha publicado recetas'
            }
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
        </>
      )}
    </div>
  );
}
