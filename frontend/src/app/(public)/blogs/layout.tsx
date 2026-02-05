import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explorar Recetas | miKitchen',
  description:
    'Explora nuestra colección de recetas de cocina. Filtra por categoría, dificultad y más.',
  openGraph: {
    title: 'Explorar Recetas | miKitchen',
    description: 'Explora nuestra colección de recetas de cocina.',
  },
};

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
