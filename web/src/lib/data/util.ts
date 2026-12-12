import { unstable_cache } from 'next/cache';
import { connectDB } from '../db';

/** Make Mongoose/lean output JSON-safe (ObjectId → string, Date → ISO string). */
export function plain<T = any>(v: unknown): T {
  return JSON.parse(JSON.stringify(v));
}

export const TAGS = {
  products: 'products',
  categories: 'categories',
  brands: 'brands',
  collections: 'collections',
  banners: 'banners',
  blogs: 'blogs',
  settings: 'settings',
} as const;

/**
 * Cache a DB read across requests (shared by every visitor) and tag it so admin mutations can
 * invalidate it with revalidateTag(tag, 'max').
 */
export function cachedQuery<A extends unknown[], R>(
  name: string,
  fn: (...args: A) => Promise<R>,
  tags: string[],
  revalidate = 300
) {
  return unstable_cache(
    async (...args: A) => {
      await connectDB();
      return fn(...args);
    },
    [name],
    { tags, revalidate }
  );
}

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
