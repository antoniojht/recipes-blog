'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { userApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

interface FollowButtonProps {
  userId: string;
  isFollowing: boolean;
  onFollowChange?: (isFollowing: boolean) => void;
}

export function FollowButton({
  userId,
  isFollowing: initialIsFollowing,
  onFollowChange,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const handleFollow = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      if (isFollowing) {
        await userApi.unfollowUser(userId);
        setIsFollowing(false);
        onFollowChange?.(false);
        toast.success('Dejaste de seguir a este usuario');
      } else {
        await userApi.followUser(userId);
        setIsFollowing(true);
        onFollowChange?.(true);
        toast.success('Ahora sigues a este usuario');
      }
    } catch (error) {
      toast.error('Error al actualizar seguimiento');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={isFollowing ? 'outline' : 'primary'}
      onClick={handleFollow}
      isLoading={isLoading}
    >
      {isFollowing ? 'Siguiendo' : 'Seguir'}
    </Button>
  );
}
