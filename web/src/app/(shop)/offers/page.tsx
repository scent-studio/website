import type { Metadata } from 'next';
import ProductListing from '@/components/shop/ProductListing';
import { getProducts } from '@/lib/data/products';
import { parseShopQuery, type SearchParams } from '@/lib/shopQuery';

export const metadata: Metadata = { title: 'Special Offers', description: 'Exclusive deals on premium fragrances.', alternates: { canonical: '/offers' } };

export default async function OffersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const q = parseShopQuery(await searchParams, 12);
  const { items, total } = await getProducts({ ...q, onSale: true, sortBy: 'discount', sortOrder: 'desc' });
  return (
    <ProductListing
      title="Special Offers"
      subtitle="Exclusive deals on luxury fragrances"
      breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Offers' }]}
      products={items as any}
      page={q.page}
      totalPages={Math.ceil(total / (q.limit || 12))}
      emptyTitle="No offers available"
      emptyDescription="Check back soon for new deals."
    />
  );
}
