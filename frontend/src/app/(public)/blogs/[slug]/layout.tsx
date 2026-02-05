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
    const res = await fetch(`${API_URL}/blogs/slug/${params.slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return {};

    const { blog } = await res.json();

    const title = `${blog.title} | miKitchen`;
    const description = blog.excerpt || blog.title;
    const canonicalUrl = `${SITE_URL}/blogs/${blog.slug}`;

    return {
      title,
      description,
      openGraph: {
        type: 'article',
        title: blog.title,
        description,
        url: canonicalUrl,
        ...(blog.featuredImage && { images: [blog.featuredImage] }),
        locale: 'es_ES',
        article: {
          publishedTime: blog.publishedAt || blog.createdAt,
          authors: [blog.author?.profile?.displayName || blog.author?.username],
        },
      },
      twitter: {
        card: 'summary_large_image',
        title: blog.title,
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

export default function BlogDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
