'use client';

import React, { useState, Fragment } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Transition } from '@headlessui/react';
import {
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  PlusIcon,
  HomeIcon,
  BookOpenIcon,
  UserIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  HeartIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const publicNavItems = [
  { name: 'Inicio', href: '/', icon: HomeIcon },
  { name: 'Recetas', href: '/blogs', icon: BookOpenIcon },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🍳</span>
              <span className="text-xl font-bold text-gray-900">miKitchen</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-6">
            {publicNavItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex md:items-center md:gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/blogs/new">
                  <Button size="sm" leftIcon={<PlusIcon className="h-4 w-4" />}>
                    Nueva Receta
                  </Button>
                </Link>

                <Link
                  href="/notifications"
                  className="relative p-2 text-gray-600 hover:text-gray-900"
                >
                  <BellIcon className="h-6 w-6" />
                </Link>

                {/* User Menu */}
                <Menu as="div" className="relative">
                  <Menu.Button className="flex items-center gap-2">
                    <Avatar
                      src={user?.profile.avatar}
                      name={user?.profile.displayName || user?.username}
                      size="sm"
                    />
                  </Menu.Button>

                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black/5 focus:outline-none">
                      <div className="p-2">
                        <div className="px-3 py-2 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-900">
                            {user?.profile.displayName || user?.username}
                          </p>
                          <p className="text-xs text-gray-500">@{user?.username}</p>
                        </div>

                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              href="/dashboard"
                              className={cn(
                                'flex items-center gap-2 px-3 py-2 text-sm rounded-md mt-1',
                                active ? 'bg-gray-100' : ''
                              )}
                            >
                              <HomeIcon className="h-4 w-4" />
                              Dashboard
                            </Link>
                          )}
                        </Menu.Item>

                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              href={`/users/${user?.username}`}
                              className={cn(
                                'flex items-center gap-2 px-3 py-2 text-sm rounded-md',
                                active ? 'bg-gray-100' : ''
                              )}
                            >
                              <UserIcon className="h-4 w-4" />
                              Mi Perfil
                            </Link>
                          )}
                        </Menu.Item>

                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              href="/favorites"
                              className={cn(
                                'flex items-center gap-2 px-3 py-2 text-sm rounded-md',
                                active ? 'bg-gray-100' : ''
                              )}
                            >
                              <HeartIcon className="h-4 w-4" />
                              Favoritos
                            </Link>
                          )}
                        </Menu.Item>

                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              href="/profile"
                              className={cn(
                                'flex items-center gap-2 px-3 py-2 text-sm rounded-md',
                                active ? 'bg-gray-100' : ''
                              )}
                            >
                              <Cog6ToothIcon className="h-4 w-4" />
                              Configuración
                            </Link>
                          )}
                        </Menu.Item>

                        {user?.role === 'admin' && (
                          <Menu.Item>
                            {({ active }) => (
                              <Link
                                href="/admin"
                                className={cn(
                                  'flex items-center gap-2 px-3 py-2 text-sm rounded-md text-primary-600',
                                  active ? 'bg-gray-100' : ''
                                )}
                              >
                                <ShieldCheckIcon className="h-4 w-4" />
                                Admin Panel
                              </Link>
                            )}
                          </Menu.Item>
                        )}

                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={handleLogout}
                                className={cn(
                                  'flex items-center gap-2 px-3 py-2 text-sm rounded-md w-full text-red-600',
                                  active ? 'bg-gray-100' : ''
                                )}
                              >
                                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                                Cerrar Sesión
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">Iniciar Sesión</Button>
                </Link>
                <Link href="/register">
                  <Button>Registrarse</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 text-gray-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="space-y-1">
              {publicNavItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              ))}

              {isAuthenticated ? (
                <>
                  <Link
                    href="/blogs/new"
                    className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <PlusIcon className="h-5 w-5" />
                    Nueva Receta
                  </Link>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <HomeIcon className="h-5 w-5" />
                    Dashboard
                  </Link>
                  <Link
                    href="/notifications"
                    className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <BellIcon className="h-5 w-5" />
                    Notificaciones
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 w-full text-left text-red-600 hover:bg-gray-100 rounded-lg"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Cerrar Sesión
                  </button>
                </>
              ) : (
                <div className="pt-4 space-y-2">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Iniciar Sesión
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">Registrarse</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
