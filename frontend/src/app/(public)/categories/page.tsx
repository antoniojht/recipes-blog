'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LoadingPage } from '@/components/ui';
import { categoryApi } from '@/lib/api';
import { Category } from '@/types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryApi.getCategories();
        setCategories(response.data.categories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Categorías</h1>
        <p className="text-gray-600">
          Explora recetas por categoría
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <Link
            key={category._id}
            href={`/categories/${category.slug}`}
            className="card p-6 hover:shadow-md transition-shadow group"
          >
            <div className="text-5xl mb-4">{getCategoryEmoji(category.slug)}</div>
            <h2 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 mb-2">
              {category.name}
            </h2>
            {category.description && (
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {category.description}
              </p>
            )}
            <p className="text-sm text-primary-600 font-medium">
              {category.blogsCount} recetas
            </p>
          </Link>
        ))}
      </div>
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
