'use client';

import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🍳</span>
              <span className="text-xl font-bold text-gray-900">miKitchen</span>
            </Link>
            <p className="mt-4 text-gray-600 max-w-md">
              Descubre y comparte las mejores recetas de cocina. Únete a nuestra
              comunidad de amantes de la gastronomía.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Explorar</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/blogs" className="text-gray-600 hover:text-primary-600">
                  Recetas
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-gray-600 hover:text-primary-600">
                  Categorías
                </Link>
              </li>
              <li>
                <Link href="/blogs?sort=popular" className="text-gray-600 hover:text-primary-600">
                  Populares
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Cuenta</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/login" className="text-gray-600 hover:text-primary-600">
                  Iniciar Sesión
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-gray-600 hover:text-primary-600">
                  Registrarse
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-center text-gray-500 text-sm">
            © {new Date().getFullYear()} miKitchen. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
