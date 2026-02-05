import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Categorías | miKitchen',
  description: 'Explora las categorías de recetas disponibles en miKitchen.',
  openGraph: {
    title: 'Categorías | miKitchen',
    description: 'Explora las categorías de recetas disponibles en miKitchen.',
  },
};

export default function CategoriesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
