import type { Metadata } from 'next';
import PageHeader from '@/components/layout/PageHeader';
import ImageCard from '@/components/ui/ImageCard';
import EmptyState from '@/components/ui/EmptyState';
import { getCategories } from '@/lib/data/content';

export const metadata: Metadata = { title: 'Perfume Categories', description: 'Explore our fragrance families and find your signature scent.', alternates: { canonical: '/categories' } };

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div>
      <PageHeader title="Categories" subtitle="Explore our fragrance families" breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Categories' }]} />
      <section className="py-16 bg-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {categories.length === 0 ? (
            <EmptyState title="No categories yet" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((c) => (
                <ImageCard key={c._id} href={`/categories/${c.slug}`} image={c.image} title={c.name} description={c.description} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
