'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { Input, Select, Button, LoadingPage, Pagination } from '@/components/ui';
import { BlogGrid } from '@/components/blog';
import { blogApi, categoryApi } from '@/lib/api';
import { Blog, Category, Pagination as PaginationType } from '@/types';

export default function BlogsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchBlogs(controller.signal);
    return () => controller.abort();
  }, [searchParams]);

  const fetchCategories = async (signal: AbortSignal) => {
    try {
      const response = await categoryApi.getCategories(signal);
      setCategories(response.data.categories);
    } catch (error) {
      if (error instanceof Error && error.name === 'CancelError') return;
      console.error('Error fetching categories:', error);
    }
  };

  const fetchBlogs = async (signal: AbortSignal) => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { page };

      const searchValue = searchParams.get('search');
      const categoryValue = searchParams.get('category');
      const difficultyValue = searchParams.get('difficulty');
      const sortValue = searchParams.get('sort');

      if (searchValue) params.search = searchValue;
      if (categoryValue) params.category = categoryValue;
      if (difficultyValue) params.difficulty = difficultyValue;
      if (sortValue) params.sort = sortValue;

      const response = await blogApi.getBlogs({ ...params, signal });
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      if (error instanceof Error && error.name === 'CancelError') return;
      console.error('Error fetching blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (difficulty) params.set('difficulty', difficulty);
    if (sort) params.set('sort', sort);
    params.set('page', '1');
    router.push(`/blogs?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/blogs?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setDifficulty('');
    setSort('');
    router.push('/blogs');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Explorar Recetas
        </h1>
        <p className="text-gray-600">
          Encuentra la receta perfecta para cualquier ocasión
        </p>
      </div>

      {/* Search & Filters */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar recetas..."
              className="pl-10"
            />
          </div>
          <Button type="submit">Buscar</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            leftIcon={<FunnelIcon className="h-4 w-4" />}
          >
            Filtros
          </Button>
        </form>

        {showFilters && (
          <div className="card p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select
                label="Categoría"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: '', label: 'Todas las categorías' },
                  ...categories.map((c) => ({ value: c.slug, label: c.name })),
                ]}
              />
              <Select
                label="Dificultad"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                options={[
                  { value: '', label: 'Todas las dificultades' },
                  { value: 'easy', label: 'Fácil' },
                  { value: 'medium', label: 'Media' },
                  { value: 'hard', label: 'Difícil' },
                ]}
              />
              <Select
                label="Ordenar por"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                options={[
                  { value: '', label: 'Más recientes' },
                  { value: 'popular', label: 'Más vistos' },
                  { value: 'likes', label: 'Más gustados' },
                ]}
              />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={applyFilters}>Aplicar Filtros</Button>
              <Button variant="ghost" onClick={clearFilters}>
                Limpiar
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <LoadingPage />
      ) : (
        <>
          <BlogGrid
            blogs={blogs}
            emptyTitle="No se encontraron recetas"
            emptyDescription="Intenta con otros filtros o términos de búsqueda"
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
