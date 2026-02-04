'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Button, Input, Textarea, Select } from '@/components/ui';
import { blogApi, categoryApi } from '@/lib/api';
import { Category } from '@/types';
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

export default function NewBlogPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BlogFormData>({
    defaultValues: {
      recipe: {
        prepTime: 0,
        cookTime: 0,
        servings: 4,
        difficulty: 'medium',
        ingredients: [{ name: '', amount: '', unit: '' }],
        instructions: [{ step: 1, content: '' }],
      },
    },
  });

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
    const fetchCategories = async () => {
      try {
        const response = await categoryApi.getCategories();
        setCategories(response.data.categories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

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

      const response = await blogApi.createBlog(blogData);
      toast.success(
        status === 'pending'
          ? 'Receta enviada para aprobación'
          : 'Borrador guardado'
      );
      router.push(`/blogs/edit/${response.data.blog._id}`);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Error al crear la receta');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Nueva Receta</h1>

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
            error={errors.excerpt?.message}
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
            placeholder="Añade cualquier información adicional sobre tu receta..."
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
