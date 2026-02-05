'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import DOMPurify from 'dompurify';
import {
  ClockIcon,
  UserGroupIcon,
  HeartIcon,
  BookmarkIcon,
  ShareIcon,
  PrinterIcon,
  FlagIcon,
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon,
  BookmarkIcon as BookmarkSolidIcon,
} from '@heroicons/react/24/solid';
import { Avatar, Button, LoadingPage } from '@/components/ui';
import { CommentSection } from '@/components/comment';
import { FollowButton } from '@/components/user';
import { blogApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Blog } from '@/types';
import {
  formatDate,
  formatTime,
  getDifficultyLabel,
  getDifficultyColor,
  formatNumber,
} from '@/lib/utils';
import toast from 'react-hot-toast';

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!params.slug) return;
    const controller = new AbortController();
    fetchBlog(params.slug as string, controller.signal);
    return () => controller.abort();
  }, [params.slug]);

  const fetchBlog = async (slug: string, signal: AbortSignal) => {
    try {
      const response = await blogApi.getBlogBySlug(slug, signal);
      setBlog(response.data.blog);
    } catch (error) {
      if (error instanceof Error && error.name === 'CancelError') return;
      console.error('Error fetching blog:', error);
      router.push('/404');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!blog) return;

    try {
      const response = await blogApi.likeBlog(blog._id);
      setBlog({
        ...blog,
        hasLiked: response.data.liked,
        stats: {
          ...blog.stats,
          likes: response.data.liked ? blog.stats.likes + 1 : blog.stats.likes - 1,
        },
      });
    } catch (error) {
      toast.error('Error al dar like');
    }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!blog) return;

    try {
      const response = await blogApi.favoriteBlog(blog._id);
      setBlog({
        ...blog,
        hasFavorited: response.data.favorited,
        stats: {
          ...blog.stats,
          favorites: response.data.favorited
            ? blog.stats.favorites + 1
            : blog.stats.favorites - 1,
        },
      });
      toast.success(
        response.data.favorited ? 'Añadido a favoritos' : 'Eliminado de favoritos'
      );
    } catch (error) {
      toast.error('Error al guardar favorito');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog?.title,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Enlace copiado al portapapeles');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  if (!blog) {
    return null;
  }

  const totalTime = (blog.recipe?.prepTime || 0) + (blog.recipe?.cookTime || 0);

  return (
    <article className="pb-16">
      {/* Hero */}
      <div className="relative h-[400px] md:h-[500px] bg-gray-100">
        {blog.featuredImage ? (
          <Image
            src={blog.featuredImage}
            alt={blog.title}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-primary-50">
            <span className="text-9xl">🍽️</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
          <div className="container mx-auto max-w-4xl">
            {blog.category && (
              <Link
                href={`/categories/${blog.category.slug}`}
                className="inline-block badge badge-primary mb-4"
              >
                {blog.category.name}
              </Link>
            )}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              {blog.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-200">
              {totalTime > 0 && (
                <div className="flex items-center gap-1">
                  <ClockIcon className="h-4 w-4" />
                  {formatTime(totalTime)}
                </div>
              )}
              {blog.recipe?.servings && (
                <div className="flex items-center gap-1">
                  <UserGroupIcon className="h-4 w-4" />
                  {blog.recipe.servings} porciones
                </div>
              )}
              {blog.recipe?.difficulty && (
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(
                    blog.recipe.difficulty
                  )}`}
                >
                  {getDifficultyLabel(blog.recipe.difficulty)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-4">
        {/* Author & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 border-b">
          <div className="flex items-center gap-4">
            <Link href={`/users/${blog.author.username}`}>
              <Avatar
                src={blog.author.profile?.avatar}
                name={blog.author.profile?.displayName || blog.author.username}
                size="lg"
              />
            </Link>
            <div>
              <Link
                href={`/users/${blog.author.username}`}
                className="font-medium text-gray-900 hover:text-primary-600"
              >
                {blog.author.profile?.displayName || blog.author.username}
              </Link>
              <p className="text-sm text-gray-500">
                Publicado el {formatDate(blog.publishedAt || blog.createdAt)}
              </p>
            </div>
            {user?.id !== blog.author.id && (
              <FollowButton
                userId={blog.author.id}
                isFollowing={blog.author.isFollowing || false}
              />
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLike}
              className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100"
            >
              {blog.hasLiked ? (
                <HeartSolidIcon className="h-5 w-5 text-red-500" />
              ) : (
                <HeartIcon className="h-5 w-5 text-gray-600" />
              )}
              <span className="text-sm">{formatNumber(blog.stats.likes)}</span>
            </button>
            <button
              onClick={handleFavorite}
              className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100"
            >
              {blog.hasFavorited ? (
                <BookmarkSolidIcon className="h-5 w-5 text-primary-600" />
              ) : (
                <BookmarkIcon className="h-5 w-5 text-gray-600" />
              )}
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <ShareIcon className="h-5 w-5 text-gray-600" />
            </button>
            <button
              onClick={handlePrint}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <PrinterIcon className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Recipe Info */}
        {blog.recipe && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b">
            <div className="text-center">
              <p className="text-sm text-gray-500">Preparación</p>
              <p className="font-semibold">
                {blog.recipe.prepTime ? formatTime(blog.recipe.prepTime) : '-'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Cocción</p>
              <p className="font-semibold">
                {blog.recipe.cookTime ? formatTime(blog.recipe.cookTime) : '-'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Porciones</p>
              <p className="font-semibold">{blog.recipe.servings || '-'}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Dificultad</p>
              <p className="font-semibold">
                {blog.recipe.difficulty
                  ? getDifficultyLabel(blog.recipe.difficulty)
                  : '-'}
              </p>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="py-8 grid md:grid-cols-3 gap-8">
          {/* Ingredients */}
          {blog.recipe?.ingredients && blog.recipe.ingredients.length > 0 && (
            <div className="md:col-span-1">
              <div className="card p-6 sticky top-4">
                <h2 className="text-xl font-bold mb-4">Ingredientes</h2>
                <ul className="space-y-2">
                  {blog.recipe.ingredients.map((ingredient, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span>
                        <strong>{ingredient.amount}</strong> {ingredient.unit}{' '}
                        {ingredient.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Instructions & Content */}
          <div
            className={
              blog.recipe?.ingredients?.length
                ? 'md:col-span-2'
                : 'md:col-span-3'
            }
          >
            {/* Instructions */}
            {blog.recipe?.instructions && blog.recipe.instructions.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold mb-4">Instrucciones</h2>
                <ol className="space-y-4">
                  {blog.recipe.instructions.map((instruction, index) => (
                    <li key={index} className="flex gap-4">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                        {instruction.step}
                      </span>
                      <div className="flex-1">
                        <p className="text-gray-700">{instruction.content}</p>
                        {instruction.image && (
                          <Image
                            src={instruction.image}
                            alt={`Paso ${instruction.step}`}
                            width={400}
                            height={300}
                            className="mt-2 rounded-lg"
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Additional Content */}
            {blog.content && (
              <div
                className="prose max-w-none"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content) }}
              />
            )}

            {/* Tags */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="mt-8 pt-8 border-t">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Etiquetas
                </h3>
                <div className="flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/blogs?tag=${tag}`}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Report */}
        <div className="py-4 border-t text-center">
          <button className="text-sm text-gray-500 hover:text-gray-700 inline-flex items-center gap-1">
            <FlagIcon className="h-4 w-4" />
            Reportar contenido
          </button>
        </div>

        {/* Comments */}
        <div className="py-8 border-t">
          <CommentSection blogId={blog._id} />
        </div>
      </div>
    </article>
  );
}
