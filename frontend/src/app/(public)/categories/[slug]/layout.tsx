import type { Metadata } from 'next';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const res = await fetch(`${API_URL}/categories/${params.slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return {};

    const { category } = await res.json();

    const title = `${category.name} | miKitchen`;
    const description = category.description || `Recetas de ${category.name}`;
    const canonicalUrl = `${SITE_URL}/categories/${category.slug}`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        ...(category.image && { images: [category.image] }),
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
      },
      alternates: {
        canonical: canonicalUrl,
      },
    };
  } catch {
    return {};
  }
}

export default function CategoryDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
