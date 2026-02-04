'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Avatar, Button, Input, Textarea } from '@/components/ui';
import { userApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

interface ProfileFormData {
  displayName: string;
  bio: string;
  avatar: string;
  location: string;
  website: string;
  twitter: string;
  instagram: string;
  youtube: string;
}

export default function ProfileSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ProfileFormData>({
    defaultValues: {
      displayName: user?.profile.displayName || '',
      bio: user?.profile.bio || '',
      avatar: user?.profile.avatar || '',
      location: user?.profile.location || '',
      website: user?.profile.socialLinks?.website || '',
      twitter: user?.profile.socialLinks?.twitter || '',
      instagram: user?.profile.socialLinks?.instagram || '',
      youtube: user?.profile.socialLinks?.youtube || '',
    },
  });

  const avatarUrl = watch('avatar');

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true);
    try {
      await userApi.updateProfile({
        displayName: data.displayName,
        bio: data.bio,
        avatar: data.avatar,
        location: data.location,
        socialLinks: {
          website: data.website || undefined,
          twitter: data.twitter || undefined,
          instagram: data.instagram || undefined,
          youtube: data.youtube || undefined,
        },
      });
      await refreshUser();
      toast.success('Perfil actualizado');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Error al actualizar perfil');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Configuración de Perfil
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Avatar Preview */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Foto de Perfil</h2>
          <div className="flex items-center gap-6">
            <Avatar
              src={avatarUrl}
              name={user?.profile.displayName || user?.username}
              size="xl"
              className="w-24 h-24"
            />
            <div className="flex-1">
              <Input
                label="URL de imagen"
                placeholder="https://ejemplo.com/tu-foto.jpg"
                helperText="Ingresa la URL de tu foto de perfil"
                {...register('avatar')}
              />
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold">Información Básica</h2>

          <Input
            label="Nombre para mostrar"
            placeholder="Tu nombre"
            error={errors.displayName?.message}
            {...register('displayName', {
              maxLength: { value: 100, message: 'Máximo 100 caracteres' },
            })}
          />

          <Textarea
            label="Biografía"
            placeholder="Cuéntanos sobre ti..."
            error={errors.bio?.message}
            {...register('bio', {
              maxLength: { value: 500, message: 'Máximo 500 caracteres' },
            })}
          />

          <Input
            label="Ubicación"
            placeholder="Ciudad, País"
            error={errors.location?.message}
            {...register('location', {
              maxLength: { value: 100, message: 'Máximo 100 caracteres' },
            })}
          />
        </div>

        {/* Social Links */}
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold">Redes Sociales</h2>

          <Input
            label="Sitio web"
            type="url"
            placeholder="https://tu-sitio.com"
            {...register('website')}
          />

          <Input
            label="Twitter"
            placeholder="@tu_usuario"
            {...register('twitter')}
          />

          <Input
            label="Instagram"
            placeholder="@tu_usuario"
            {...register('instagram')}
          />

          <Input
            label="YouTube"
            placeholder="URL de tu canal"
            {...register('youtube')}
          />
        </div>

        {/* Account Info (read-only) */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold">Información de Cuenta</h2>

          <div>
            <label className="label">Nombre de usuario</label>
            <p className="text-gray-900">@{user?.username}</p>
            <p className="text-sm text-gray-500 mt-1">
              No se puede cambiar el nombre de usuario
            </p>
          </div>

          <div>
            <label className="label">Correo electrónico</label>
            <p className="text-gray-900">{user?.email}</p>
          </div>

          <div>
            <label className="label">Rol</label>
            <p className="text-gray-900 capitalize">{user?.role}</p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <Button type="submit" isLoading={isSubmitting}>
            Guardar Cambios
          </Button>
        </div>
      </form>
    </div>
  );
}
