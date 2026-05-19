import { Metadata, ResolvingMetadata } from 'next';
import ClientPage from './ClientPage';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const resolvedParams = await params;
  const id = resolvedParams.id;
  // Use absolute URL for the API
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  
  try {
    const res = await fetch(`${apiUrl}/podcast/${id}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const podcast = await res.json();
      const title = `${podcast.title} - PodCamp`;
      const description = podcast.description || 'Bu harika podcasti PodCamp üzerinde dinle ve keşfet!';
      const coverUrl = podcast.coverImageUrl || 'https://podcamp.app/og-image.jpg';

      return {
        title,
        description,
        openGraph: {
          title,
          description,
          images: [{ url: coverUrl }],
          type: 'website',
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: [coverUrl],
        }
      };
    }
  } catch (error) {
    console.error('Failed to generate metadata for podcast:', error);
  }

  return {
    title: 'Podcast | PodCamp',
    description: 'PodCamp ile en iyi podcastleri keşfet.',
  };
}

export default function Page() {
  return <ClientPage />;
}
