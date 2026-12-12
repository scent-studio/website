import type { Metadata } from 'next';
import PageHeader from '@/components/layout/PageHeader';
import ImageCard from '@/components/ui/ImageCard';
import EmptyState from '@/components/ui/EmptyState';
import { getActiveCollections } from '@/lib/data/content';

export const metadata: Metadata = { title: 'Fragrance Collections', description: 'Curated fragrance stories, each telling a unique tale.', alternates: { canonical: '/collections' } };

export default async function CollectionsPage() {
  const collections = await getActiveCollections();
  return (
    <div>
      <PageHeader title="Collections" subtitle="Curated fragrance stories, each telling a unique tale" breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Collections' }]} />
      <section className="py-16 bg-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {collections.length === 0 ? (
            <EmptyState title="No collections yet" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {collections.map((c) => (
                <ImageCard key={c._id} href={`/collections/${c.slug}`} image={c.image} title={c.name} description={c.description} aspect="aspect-[16/9]" sizes="(max-width: 768px) 100vw, 50vw" />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
