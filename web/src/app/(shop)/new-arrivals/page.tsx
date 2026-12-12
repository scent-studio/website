import type { Metadata } from 'next';
import ProductListing from '@/components/shop/ProductListing';
import { getProducts } from '@/lib/data/products';
import { parseShopQuery, type SearchParams } from '@/lib/shopQuery';

export const metadata: Metadata = {
  title: 'New Arrivals',
  description: 'Discover the latest additions to our collection',
  alternates: { canonical: '/new-arrivals' },
};

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const q = parseShopQuery(await searchParams, 12);
  const { items, total } = await getProducts({ ...q, flags: { isNewArrival: true } });
  return (
    <ProductListing
      title="New Arrivals"
      subtitle="Discover the latest additions to our collection"
      breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'New Arrivals' }]}
      products={items as any}
      page={q.page}
      totalPages={Math.ceil(total / (q.limit || 12))}
      emptyTitle="No new arrivals"
    />
  );
}
