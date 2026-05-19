import { Metadata, ResolvingMetadata } from 'next';
import ClientPage from './ClientPage';

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const resolvedParams = await params;
  const username = resolvedParams.username;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  
  try {
    const res = await fetch(`${apiUrl}/user/${username}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const profile = await res.json();
      const title = `${profile.firstName} ${profile.lastName} (@${profile.username}) | PodCamp`;
      const description = profile.bio || `${profile.firstName} PodCamp'te podcast yayınlıyor!`;
      const coverUrl = profile.avatarUrl || 'https://podcamp.app/og-image.jpg';

      return {
        title,
        description,
        openGraph: {
          title,
          description,
          images: [{ url: coverUrl }],
          type: 'profile',
        },
        twitter: {
          card: 'summary',
          title,
          description,
          images: [coverUrl],
        }
      };
    }
  } catch (error) {
    console.error('Failed to generate metadata for profile:', error);
  }

  return {
    title: `@${username} | PodCamp`,
    description: 'PodCamp ile en iyi podcastleri keşfet.',
  };
}

export default function Page() {
  return <ClientPage />;
}
