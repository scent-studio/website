import mongoose from 'mongoose';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import '@/models/Review';
import { dataFlag, dataFlagArray, resolveImage, resolveImages, DATA_MARKER } from '../media';
import { cachedQuery, plain, TAGS } from './util';

/** Light projection for cards/lists: never returns image blobs or long text. */
const LIST_PROJECTION = {
  name: 1,
  slug: 1,
  price: 1,
  discount: 1,
  discountedPrice: 1,
  sizes: 1,
  rating: 1,
  numReviews: 1,
  gender: 1,
  tags: 1,
  isFeatured: 1,
  isTrending: 1,
  isBestSeller: 1,
  isNewArrival: 1,
  isGiftSet: 1,
  isLimitedEdition: 1,
  isVisible: 1,
  brand: 1,
  category: 1,
  stock: 1,
  createdAt: 1,
  updatedAt: 1,
  _thumb: dataFlag('$thumbnail'),
  _img0: dataFlag({ $arrayElemAt: ['$images', 0] }),
};

/** Detail docs: swap base64 images for markers, drop the thumbnail blob. */
const detailPipeline = (match: Record<string, unknown>) => [
  { $match: match },
  { $limit: 1 },
  { $addFields: { images: dataFlagArray('images') } },
  { $project: { thumbnail: 0 } },
];

function toCard(doc: any) {
  const { _thumb, _img0, ...rest } = doc;
  const v = rest.updatedAt;
  const image = _thumb ? resolveImage(_thumb, 'product', rest._id, 'thumb', v) : resolveImage(_img0, 'product', rest._id, 0, v);
  return { ...rest, images: image ? [image] : [] };
}

function toDetail(doc: any) {
  return { ...doc, images: resolveImages(doc.images, 'product', doc._id, doc.updatedAt) };
}

const populateRefs = [
  { path: 'category', select: 'name slug' },
  { path: 'brand', select: 'name slug' },
];

export interface ProductQuery {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  gender?: string;
  concentration?: string;
  season?: string;
  occasion?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
  flags?: Partial<Record<'isFeatured' | 'isTrending' | 'isBestSeller' | 'isNewArrival' | 'isGiftSet', boolean>>;
  size?: string;
  onSale?: boolean;
}

const SORTABLE = new Set(['createdAt', 'price', 'discountedPrice', 'rating', 'name', 'totalSales', 'discount']);

async function resolveRef(model: any, value: string) {
  if (mongoose.Types.ObjectId.isValid(value)) return value;
  const doc: any = await model.findOne({ slug: value }, { _id: 1 }).lean();
  return doc?._id ?? null;
}

async function listProducts(q: ProductQuery) {
  const page = Math.max(q.page || 1, 1);
  const limit = Math.min(Math.max(q.limit || 12, 1), 100);
  const filter: Record<string, any> = { isVisible: true };

  if (q.category) {
    const id = await resolveRef(Category, q.category);
    if (!id) return { items: [], total: 0, page, limit };
    filter.category = id;
  }
  if (q.brand) {
    const id = await resolveRef(Brand, q.brand);
    if (!id) return { items: [], total: 0, page, limit };
    filter.brand = id;
  }
  if (q.gender) filter.gender = q.gender;
  if (q.concentration) filter.concentration = q.concentration;
  if (q.season) filter.season = q.season;
  if (q.occasion) filter.occasion = q.occasion;
  if (q.tags?.length) filter.tags = { $in: q.tags };
  if (q.size) filter['sizes.size'] = { $regex: q.size.replace(/\D/g, '') || q.size, $options: 'i' };
  for (const [k, v] of Object.entries(q.flags || {})) if (v) filter[k] = true;
  if (q.onSale) filter.discount = { $gt: 0 };
  if (q.minPrice != null || q.maxPrice != null) {
    filter.discountedPrice = {};
    if (q.minPrice != null) filter.discountedPrice.$gte = q.minPrice;
    if (q.maxPrice != null) filter.discountedPrice.$lte = q.maxPrice;
  }

  const projection: Record<string, any> = { ...LIST_PROJECTION };
  let sort: Record<string, any> = {};
  if (q.search) {
    filter.$text = { $search: q.search };
    projection.score = { $meta: 'textScore' };
    sort = { score: { $meta: 'textScore' } };
  } else {
    const key = SORTABLE.has(q.sortBy || '') ? (q.sortBy as string) : 'createdAt';
    sort = { [key]: q.sortOrder === 'asc' ? 1 : -1, _id: -1 };
  }

  const [docs, total] = await Promise.all([
    Product.find(filter, projection).populate(populateRefs).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return { items: docs.map(toCard), total, page, limit };
}

export const getProducts = cachedQuery(
  'products:list',
  async (q: ProductQuery) => plain(await listProducts(q)) as Awaited<ReturnType<typeof listProducts>>,
  [TAGS.products, TAGS.categories, TAGS.brands],
  120
);

export const getProductBySlug = cachedQuery(
  'products:slug',
  async (slug: string) => {
    const [doc] = await Product.aggregate(detailPipeline({ slug, isVisible: true }));
    if (!doc) return null;
    const [populated] = await Product.populate([doc], populateRefs);
    return plain(toDetail(populated));
  },
  [TAGS.products],
  300
);

export const getRelatedProducts = cachedQuery(
  'products:related',
  async (id: string) => {
    const base: any = await Product.findById(id, { category: 1, brand: 1, gender: 1 }).lean();
    if (!base) return [];
    const or: any[] = [{ category: base.category }, { gender: base.gender }];
    if (base.brand) or.push({ brand: base.brand });
    const docs = await Product.find({ _id: { $ne: id }, isVisible: true, $or: or }, LIST_PROJECTION as any)
      .populate(populateRefs)
      .sort({ rating: -1 })
      .limit(4)
      .lean();
    return plain(docs.map(toCard));
  },
  [TAGS.products],
  300
);

const homeQuery = async (filter: Record<string, unknown>, limit = 4) =>
  plain(
    (await Product.find({ isVisible: true, ...filter }, LIST_PROJECTION as any).populate(populateRefs).sort({ createdAt: -1 }).limit(limit).lean()).map(toCard)
  );

export const getHomeProducts = cachedQuery(
  'products:home',
  async () => {
    const [bundles, newArrivals, newArrivals100, bestSellers, women, men, unisex] = await Promise.all([
      homeQuery({ isGiftSet: true }),
      homeQuery({ isNewArrival: true }),
      homeQuery({ isNewArrival: true, 'sizes.size': { $regex: '100', $options: 'i' } }),
      homeQuery({ isBestSeller: true }),
      homeQuery({ gender: 'female' }),
      homeQuery({ gender: 'male' }),
      homeQuery({ gender: 'unisex' }),
    ]);
    return { bundles, newArrivals, newArrivals100, bestSellers, women, men, unisex } as Record<string, any[]>;
  },
  [TAGS.products],
  300
);

export const getAllProductSlugs = cachedQuery(
  'products:slugs',
  async () => plain(await Product.find({ isVisible: true }, { slug: 1, updatedAt: 1 }).lean()) as { slug: string; updatedAt: string }[],
  [TAGS.products],
  3600
);

export { toCard, toDetail, detailPipeline, LIST_PROJECTION, DATA_MARKER };
