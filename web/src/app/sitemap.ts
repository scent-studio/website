import type { MetadataRoute } from 'next';
import { getAllProductSlugs } from '@/lib/data/products';
import { getActiveCollections, getBlogs, getCategories } from '@/lib/data/content';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const statics: [string, MetadataRoute.Sitemap[number]['changeFrequency'], number][] = [
    ['', 'weekly', 1], ['/shop', 'weekly', 0.9], ['/categories', 'weekly', 0.8], ['/new-arrivals', 'weekly', 0.8],
    ['/best-sellers', 'weekly', 0.8], ['/offers', 'weekly', 0.6], ['/collections', 'weekly', 0.6], ['/blog', 'weekly', 0.7],
    ['/about', 'monthly', 0.7], ['/contact', 'monthly', 0.7], ['/faq', 'monthly', 0.6],
    ['/privacy-policy', 'yearly', 0.3], ['/terms', 'yearly', 0.3], ['/shipping-policy', 'yearly', 0.3], ['/return-policy', 'yearly', 0.3],
  ];
  const entries: MetadataRoute.Sitemap = statics.map(([p, changeFrequency, priority]) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency, priority }));

  try {
    const [products, categories, collections, blogs] = await Promise.all([getAllProductSlugs(), getCategories(), getActiveCollections(), getBlogs(1, 200)]);
    for (const p of products) entries.push({ url: `${SITE_URL}/product/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: 'weekly', priority: 0.8 });
    for (const c of categories) entries.push({ url: `${SITE_URL}/categories/${c.slug}`, lastModified: new Date(c.updatedAt), changeFrequency: 'weekly', priority: 0.7 });
    for (const c of collections) entries.push({ url: `${SITE_URL}/collections/${c.slug}`, lastModified: new Date(c.updatedAt), changeFrequency: 'weekly', priority: 0.6 });
    for (const b of blogs.items) entries.push({ url: `${SITE_URL}/blog/${b.slug}`, lastModified: new Date(b.updatedAt), changeFrequency: 'monthly', priority: 0.6 });
  } catch {
    /* DB unavailable (e.g. build without credentials): static entries only */
  }
  return entries;
}
