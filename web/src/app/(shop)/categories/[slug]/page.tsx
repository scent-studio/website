import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductListing from '@/components/shop/ProductListing';
import { getCategoryBySlug } from '@/lib/data/content';
import { getProducts } from '@/lib/data/products';
import { parseShopQuery, type SearchParams } from '@/lib/shopQuery';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) return { title: 'Category not found' };
  return { title: category.name, description: category.description || `Shop ${category.name} perfumes at Scent Studio.`, alternates: { canonical: `/categories/${category.slug}` } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const q = parseShopQuery(await searchParams, 12);
  const { items, total } = await getProducts({ ...q, category: slug });
  return (
    <ProductListing
      title={category.name}
      subtitle={category.description}
      breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Categories', path: '/categories' }, { label: category.name }]}
      products={items as any}
      page={q.page}
      totalPages={Math.ceil(total / (q.limit || 12))}
      emptyTitle="No products found"
      emptyDescription="This category has no products yet."
    />
  );
}
