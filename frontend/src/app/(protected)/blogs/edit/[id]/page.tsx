'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Button, Input, Textarea, Select, LoadingPage } from '@/components/ui';
import { blogApi, categoryApi } from '@/lib/api';
import { Category, Blog } from '@/types';
import toast from 'react-hot-toast';

interface BlogFormData {
  title: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  category: string;
  tags: string;
  recipe: {
    prepTime: number;
    cookTime: number;
    servings: number;
    difficulty: 'easy' | 'medium' | 'hard';
    ingredients: { name: string; amount: string; unit: string }[];
    instructions: { step: number; content: string }[];
  };
}

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [blog, setBlog] = useState<Blog | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlogFormData>();

  const {
    fields: ingredientFields,
    append: appendIngredient,
    remove: removeIngredient,
  } = useFieldArray({ control, name: 'recipe.ingredients' });

  const {
    fields: instructionFields,
    append: appendInstruction,
    remove: removeInstruction,
  } = useFieldArray({ control, name: 'recipe.instructions' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, blogRes] = await Promise.all([
          categoryApi.getCategories(),
          blogApi.getMyBlogs({ limit: 100 }),
        ]);
        setCategories(categoriesRes.data.categories);

        const foundBlog = blogRes.data.blogs.find(
          (b: Blog) => b._id === params.id
        );
        if (foundBlog) {
          setBlog(foundBlog);
          reset({
            title: foundBlog.title,
            excerpt: foundBlog.excerpt,
            content: foundBlog.content,
            featuredImage: foundBlog.featuredImage,
            category: foundBlog.category?._id || '',
            tags: foundBlog.tags?.join(', ') || '',
            recipe: {
              prepTime: foundBlog.recipe?.prepTime || 0,
              cookTime: foundBlog.recipe?.cookTime || 0,
              servings: foundBlog.recipe?.servings || 4,
              difficulty: foundBlog.recipe?.difficulty || 'medium',
              ingredients: foundBlog.recipe?.ingredients?.length
                ? foundBlog.recipe.ingredients
                : [{ name: '', amount: '', unit: '' }],
              instructions: foundBlog.recipe?.instructions?.length
                ? foundBlog.recipe.instructions
                : [{ step: 1, content: '' }],
            },
          });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Error al cargar el blog');
        router.push('/blogs/my');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [params.id, reset, router]);

  const onSubmit = async (data: BlogFormData, status: 'draft' | 'pending') => {
    setIsSubmitting(true);
    try {
      const blogData = {
        ...data,
        tags: data.tags ? data.tags.split(',').map((t) => t.trim().toLowerCase()) : [],
        recipe: {
          ...data.recipe,
          ingredients: data.recipe.ingredients.filter((i) => i.name.trim()),
          instructions: data.recipe.instructions
            .filter((i) => i.content.trim())
            .map((i, idx) => ({ ...i, step: idx + 1 })),
        },
        status,
      };

      await blogApi.updateBlog(params.id as string, blogData);
      toast.success(
        status === 'pending'
          ? 'Receta enviada para aprobación'
          : 'Cambios guardados'
      );
      router.push('/blogs/my');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Error al actualizar la receta');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  if (!blog) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p>Blog no encontrado</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Editar Receta</h1>

      {blog.status === 'rejected' && blog.rejectionReason && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
          <h3 className="font-medium text-red-800 mb-1">Razón del rechazo:</h3>
          <p className="text-red-700">{blog.rejectionReason}</p>
        </div>
      )}

      <form className="space-y-8">
        {/* Basic Info */}
        <div className="card p-6 space-y-6">
          <h2 className="text-xl font-semibold">Información Básica</h2>

          <Input
            label="Título de la receta"
            placeholder="Ej: Pasta carbonara tradicional"
            error={errors.title?.message}
            {...register('title', { required: 'El título es requerido' })}
          />

          <Textarea
            label="Descripción breve"
            placeholder="Una breve descripción de tu receta..."
            {...register('excerpt')}
          />

          <Input
            label="URL de imagen destacada"
            placeholder="https://ejemplo.com/imagen.jpg"
            {...register('featuredImage')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Categoría"
              options={[
                { value: '', label: 'Seleccionar categoría' },
                ...categories.map((c) => ({ value: c._id, label: c.name })),
              ]}
              {...register('category')}
            />

            <Input
              label="Etiquetas"
              placeholder="pasta, italiana, rapida (separadas por coma)"
              {...register('tags')}
            />
          </div>
        </div>

        {/* Recipe Details */}
        <div className="card p-6 space-y-6">
          <h2 className="text-xl font-semibold">Detalles de la Receta</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Input
              label="Preparación (min)"
              type="number"
              min={0}
              {...register('recipe.prepTime', { valueAsNumber: true })}
            />
            <Input
              label="Cocción (min)"
              type="number"
              min={0}
              {...register('recipe.cookTime', { valueAsNumber: true })}
            />
            <Input
              label="Porciones"
              type="number"
              min={1}
              {...register('recipe.servings', { valueAsNumber: true })}
            />
            <Select
              label="Dificultad"
              options={[
                { value: 'easy', label: 'Fácil' },
                { value: 'medium', label: 'Media' },
                { value: 'hard', label: 'Difícil' },
              ]}
              {...register('recipe.difficulty')}
            />
          </div>
        </div>

        {/* Ingredients */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Ingredientes</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() => appendIngredient({ name: '', amount: '', unit: '' })}
            >
              Añadir
            </Button>
          </div>

          {ingredientFields.map((field, index) => (
            <div key={field.id} className="flex gap-3 items-start">
              <Input
                placeholder="Cantidad"
                className="w-24"
                {...register(`recipe.ingredients.${index}.amount`)}
              />
              <Input
                placeholder="Unidad"
                className="w-24"
                {...register(`recipe.ingredients.${index}.unit`)}
              />
              <Input
                placeholder="Ingrediente"
                className="flex-1"
                {...register(`recipe.ingredients.${index}.name`)}
              />
              {ingredientFields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeIngredient(index)}
                >
                  <TrashIcon className="h-4 w-4 text-red-500" />
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Instructions */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Instrucciones</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() =>
                appendInstruction({ step: instructionFields.length + 1, content: '' })
              }
            >
              Añadir Paso
            </Button>
          </div>

          {instructionFields.map((field, index) => (
            <div key={field.id} className="flex gap-3 items-start">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
                {index + 1}
              </span>
              <Textarea
                placeholder={`Paso ${index + 1}...`}
                className="flex-1"
                {...register(`recipe.instructions.${index}.content`)}
              />
              {instructionFields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeInstruction(index)}
                >
                  <TrashIcon className="h-4 w-4 text-red-500" />
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Additional Content */}
        <div className="card p-6 space-y-4">
          <h2 className="text-xl font-semibold">Contenido Adicional</h2>
          <Textarea
            label="Notas, consejos o historia (opcional)"
            placeholder="Añade cualquier información adicional..."
            className="min-h-[200px]"
            {...register('content')}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleSubmit((data) => onSubmit(data, 'draft'))}
            isLoading={isSubmitting}
          >
            Guardar Borrador
          </Button>
          <Button
            type="button"
            onClick={handleSubmit((data) => onSubmit(data, 'pending'))}
            isLoading={isSubmitting}
          >
            Enviar para Aprobación
          </Button>
        </div>
      </form>
    </div>
  );
}
