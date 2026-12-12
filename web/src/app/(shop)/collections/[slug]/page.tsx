import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductListing from '@/components/shop/ProductListing';
import { getCollectionBySlug } from '@/lib/data/content';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCollectionBySlug((await params).slug);
  if (!c) return { title: 'Collection not found' };
  return { title: c.name, description: c.description || `Shop the ${c.name} collection.`, alternates: { canonical: `/collections/${c.slug}` } };
}

export default async function CollectionPage({ params }: Props) {
  const c = await getCollectionBySlug((await params).slug);
  if (!c) notFound();
  return (
    <ProductListing
      title={c.name}
      subtitle={c.description}
      breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Collections', path: '/collections' }, { label: c.name }]}
      products={c.products}
      emptyTitle="Collection is empty"
      emptyDescription="This collection has no products yet."
    />
  );
}
