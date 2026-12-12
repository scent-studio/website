import type { Metadata } from 'next';
import ShopView from '@/components/shop/ShopView';
import { getProducts } from '@/lib/data/products';
import { parseShopQuery, type SearchParams } from '@/lib/shopQuery';

export const metadata: Metadata = {
  title: 'Shop Perfumes',
  description: 'Discover your signature scent from our curated collection of premium-inspired perfumes in Pakistan.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const q = parseShopQuery(await searchParams, 12);
  const { items, total } = await getProducts(q);
  return <ShopView products={items as any} total={total} page={q.page || 1} totalPages={Math.ceil(total / (q.limit || 12))} sort={q.sort} search={q.search || ''} />;
}
