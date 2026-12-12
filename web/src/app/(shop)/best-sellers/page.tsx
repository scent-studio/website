import type { Metadata } from 'next';
import ProductListing from '@/components/shop/ProductListing';
import { getProducts } from '@/lib/data/products';
import { parseShopQuery, type SearchParams } from '@/lib/shopQuery';

export const metadata: Metadata = {
  title: 'Best Sellers',
  description: 'Our most beloved fragrances, chosen by connoisseurs worldwide',
  alternates: { canonical: '/best-sellers' },
};

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const q = parseShopQuery(await searchParams, 12);
  const { items, total } = await getProducts({ ...q, flags: { isBestSeller: true } });
  return (
    <ProductListing
      title="Best Sellers"
      subtitle="Our most beloved fragrances, chosen by connoisseurs worldwide"
      breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Best Sellers' }]}
      products={items as any}
      page={q.page}
      totalPages={Math.ceil(total / (q.limit || 12))}
      emptyTitle="No best sellers yet"
    />
  );
}
