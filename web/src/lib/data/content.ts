import Category from '@/models/Category';
import Brand from '@/models/Brand';
import Collection from '@/models/Collection';
import Banner from '@/models/Banner';
import Blog from '@/models/Blog';
import Settings from '@/models/Settings';
import Product from '@/models/Product';
import { dataFlag, resolveImage } from '../media';
import { cachedQuery, plain, TAGS } from './util';
import { LIST_PROJECTION, toCard } from './products';

const populateRefs = [
  { path: 'category', select: 'name slug' },
  { path: 'brand', select: 'name slug' },
];

/* ---------- Categories ---------- */
const categoryProjection = { name: 1, slug: 1, description: 1, isActive: 1, updatedAt: 1, image: dataFlag('$image') };
const mapCategory = (c: any) => ({ ...c, image: resolveImage(c.image, 'category', c._id, 'image', c.updatedAt) });

export const getCategories = cachedQuery(
  'categories:list',
  async () => plain((await Category.find({ isActive: true }, categoryProjection as any).sort('name').lean()).map(mapCategory)) as any[],
  [TAGS.categories],
  600
);
export const getCategoryBySlug = cachedQuery(
  'categories:slug',
  async (slug: string) => {
    const c = await Category.findOne({ slug, isActive: true }, categoryProjection as any).lean();
    return c ? (plain(mapCategory(c)) as any) : null;
  },
  [TAGS.categories],
  600
);

/* ---------- Brands ---------- */
const brandProjection = { name: 1, slug: 1, description: 1, website: 1, isActive: 1, updatedAt: 1, logo: dataFlag('$logo') };
const mapBrand = (b: any) => ({ ...b, logo: resolveImage(b.logo, 'brand', b._id, 'logo', b.updatedAt) });

export const getBrands = cachedQuery(
  'brands:list',
  async () => plain((await Brand.find({ isActive: true }, brandProjection as any).sort('name').lean()).map(mapBrand)) as any[],
  [TAGS.brands],
  600
);
export const getBrandBySlug = cachedQuery(
  'brands:slug',
  async (slug: string) => {
    const b = await Brand.findOne({ slug, isActive: true }, brandProjection as any).lean();
    return b ? (plain(mapBrand(b)) as any) : null;
  },
  [TAGS.brands],
  600
);

/* ---------- Collections ---------- */
const collectionProjection = { name: 1, slug: 1, description: 1, isActive: 1, products: 1, updatedAt: 1, image: dataFlag('$image') };

async function hydrateCollection(c: any, withProducts: boolean) {
  const base = { ...c, image: resolveImage(c.image, 'collection', c._id, 'image', c.updatedAt) };
  if (!withProducts) return { ...base, products: (c.products || []).map(String) };
  const docs = await Product.find({ _id: { $in: c.products || [] }, isVisible: true }, LIST_PROJECTION as any).populate(populateRefs).lean();
  return { ...base, products: docs.map(toCard) };
}

export const getActiveCollections = cachedQuery(
  'collections:active',
  async () => {
    const cols = await Collection.find({ isActive: true }, collectionProjection as any).sort('name').lean();
    return plain(await Promise.all(cols.map((c) => hydrateCollection(c, false)))) as any[];
  },
  [TAGS.collections],
  600
);
export const getCollectionBySlug = cachedQuery(
  'collections:slug',
  async (slug: string) => {
    const c = await Collection.findOne({ slug, isActive: true }, collectionProjection as any).lean();
    return c ? (plain(await hydrateCollection(c, true)) as any) : null;
  },
  [TAGS.collections, TAGS.products],
  600
);

/* ---------- Banners ---------- */
export const getActiveBanners = cachedQuery(
  'banners:active',
  async (type?: string) => {
    const filter: Record<string, unknown> = { isActive: true };
    if (type) filter.type = type;
    const rows = await Banner.find(filter, { title: 1, subtitle: 1, description: 1, link: 1, type: 1, order: 1, isActive: 1, updatedAt: 1, image: dataFlag('$image') } as any)
      .sort('order')
      .lean();
    return plain(rows.map((b: any) => ({ ...b, image: resolveImage(b.image, 'banner', b._id, 'image', b.updatedAt) }))) as any[];
  },
  [TAGS.banners],
  600
);

/* ---------- Blogs ---------- */
const blogListProjection = { title: 1, slug: 1, excerpt: 1, tags: 1, author: 1, isPublished: 1, publishedAt: 1, createdAt: 1, updatedAt: 1, image: dataFlag('$image') };
const mapBlog = (b: any) => ({ ...b, image: resolveImage(b.image, 'blog', b._id, 'image', b.updatedAt) });

export const getBlogs = cachedQuery(
  'blogs:list',
  async (page: number, limit: number, tag?: string) => {
    const filter: Record<string, unknown> = { isPublished: true };
    if (tag) filter.tags = tag;
    const [rows, total] = await Promise.all([
      Blog.find(filter, blogListProjection as any).sort('-publishedAt').skip((page - 1) * limit).limit(limit).lean(),
      Blog.countDocuments(filter),
    ]);
    return plain({ items: rows.map(mapBlog), total, page, limit }) as { items: any[]; total: number; page: number; limit: number };
  },
  [TAGS.blogs],
  600
);
export const getBlogBySlug = cachedQuery(
  'blogs:slug',
  async (slug: string) => {
    const b = await Blog.findOne({ slug, isPublished: true }, { ...blogListProjection, content: 1 } as any).lean();
    return b ? (plain(mapBlog(b)) as any) : null;
  },
  [TAGS.blogs],
  600
);

/* ---------- Settings (public subset only) ---------- */
export const getPublicSettings = cachedQuery(
  'settings:public',
  async () => {
    let s: any = await Settings.findOne().lean();
    if (!s) s = (await Settings.create({ storeName: 'Scent Studio' })).toObject();
    // Never expose SMTP credentials / analytics secrets publicly.
    const { smtp, ...rest } = s;
    void smtp;
    return plain(rest) as any;
  },
  [TAGS.settings],
  600
);
