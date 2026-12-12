import type { ProductQuery } from './data/products';

export type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** UI sort keys → database sort. (The old API silently ignored `sort`, so sorting never worked.) */
const SORTS: Record<string, Pick<ProductQuery, 'sortBy' | 'sortOrder'>> = {
  newest: { sortBy: 'createdAt', sortOrder: 'desc' },
  'price-asc': { sortBy: 'discountedPrice', sortOrder: 'asc' },
  'price-desc': { sortBy: 'discountedPrice', sortOrder: 'desc' },
  rating: { sortBy: 'rating', sortOrder: 'desc' },
  popular: { sortBy: 'totalSales', sortOrder: 'desc' },
  'name-asc': { sortBy: 'name', sortOrder: 'asc' },
};

export function parseShopQuery(sp: SearchParams, limit = 12): ProductQuery & { sort: string } {
  const sort = one(sp.sort) && SORTS[one(sp.sort)!] ? one(sp.sort)! : 'newest';
  const num = (v: string | undefined) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);
  const list = (v: string | undefined) => v?.split(',').map((s) => s.trim()).filter(Boolean);
  const gender = list(one(sp.gender));
  return {
    sort,
    ...SORTS[sort],
    page: Math.max(parseInt(one(sp.page) || '1', 10) || 1, 1),
    limit,
    search: one(sp.search)?.trim() || undefined,
    category: list(one(sp.category))?.[0],
    brand: list(one(sp.brand))?.[0],
    gender: gender?.[0],
    minPrice: num(one(sp.minPrice)),
    maxPrice: num(one(sp.maxPrice)),
    size: list(one(sp.size))?.[0],
  };
}
