'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { Button, LoadingPage } from '@/components/ui';
import { BlogGrid } from '@/components/blog';
import { blogApi, categoryApi } from '@/lib/api';
import { Blog, Category } from '@/types';

export default function HomePage() {
  const [featuredBlogs, setFeaturedBlogs] = useState<Blog[]>([]);
  const [recentBlogs, setRecentBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, recentRes, categoriesRes] = await Promise.all([
          blogApi.getBlogs({ limit: 3, sort: 'popular' }),
          blogApi.getBlogs({ limit: 6 }),
          categoryApi.getCategories(),
        ]);

        setFeaturedBlogs(featuredRes.data.blogs);
        setRecentBlogs(recentRes.data.blogs);
        setCategories(categoriesRes.data.categories);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 text-white">
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Descubre el arte de cocinar
          </h1>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Explora miles de recetas, comparte tus creaciones y conecta con una
            comunidad apasionada por la gastronomía.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/blogs">
              <Button size="lg" variant="secondary">
                Explorar Recetas
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-primary-600"
              >
                Únete Gratis
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Blogs */}
      {featuredBlogs.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                Recetas Populares
              </h2>
              <Link
                href="/blogs?sort=popular"
                className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
              >
                Ver todas
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <BlogGrid blogs={featuredBlogs} />
          </div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
              Explora por Categorías
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.slice(0, 8).map((category) => (
                <Link
                  key={category._id}
                  href={`/categories/${category.slug}`}
                  className="card p-6 text-center hover:shadow-md transition-shadow group"
                >
                  <div className="text-4xl mb-3">
                    {getCategoryEmoji(category.slug)}
                  </div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {category.blogsCount} recetas
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Blogs */}
      {recentBlogs.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                Recetas Recientes
              </h2>
              <Link
                href="/blogs"
                className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
              >
                Ver todas
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <BlogGrid blogs={recentBlogs} />
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            ¿Listo para compartir tus recetas?
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            Únete a nuestra comunidad y comparte tus creaciones culinarias con
            miles de amantes de la cocina.
          </p>
          <Link href="/register">
            <Button size="lg">Crear Cuenta Gratis</Button>
          </Link>
        </div>
      </section>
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
