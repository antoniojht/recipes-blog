import type { Metadata } from 'next';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: { username: string };
}): Promise<Metadata> {
  try {
    const res = await fetch(`${API_URL}/users/${params.username}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return {};

    const { user } = await res.json();

    const displayName = user.profile?.displayName || user.username;
    const title = `${displayName} | miKitchen`;
    const description = user.profile?.bio || `Perfil de ${displayName} en miKitchen`;
    const canonicalUrl = `${SITE_URL}/users/${user.username}`;

    return {
      title,
      description,
      openGraph: {
        type: 'profile',
        title: displayName,
        description,
        url: canonicalUrl,
        ...(user.profile?.avatar && { images: [user.profile.avatar] }),
        profile: {
          username: user.username,
        },
      },
      twitter: {
        card: 'summary',
        title: displayName,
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

export default function UserProfileLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
