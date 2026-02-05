import { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/blogs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/categories`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  ];

  try {
    const [blogsRes, categoriesRes] = await Promise.all([
      fetch(`${API_URL}/blogs?limit=100`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/categories`, { next: { revalidate: 3600 } }),
    ]);

    const blogsData = await blogsRes.json();
    const categoriesData = await categoriesRes.json();

    const blogUrls: MetadataRoute.Sitemap = (blogsData.blogs || []).map(
      (blog: { slug: string; publishedAt?: string }) => ({
        url: `${SITE_URL}/blogs/${blog.slug}`,
        lastModified: blog.publishedAt ? new Date(blog.publishedAt) : new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.9,
      })
    );

    const categoryUrls: MetadataRoute.Sitemap = (categoriesData.categories || []).map(
      (cat: { slug: string }) => ({
        url: `${SITE_URL}/categories/${cat.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })
    );

    return [...staticPages, ...blogUrls, ...categoryUrls];
  } catch {
    return staticPages;
  }
}
