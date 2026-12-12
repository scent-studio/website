import { z } from 'zod';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import Collection from '@/models/Collection';
import Banner from '@/models/Banner';
import Blog from '@/models/Blog';
import Coupon from '@/models/Coupon';
import Product from '@/models/Product';
import { makeCrud } from './crud';
import { ApiError } from './http';
import { TAGS } from './data/util';
import { couponSchema, couponUpdateSchema, nameDescSchema } from './validators';

const refCount = (field: 'category' | 'brand', label: string) => async (id: string) => {
  const n = await Product.countDocuments({ [field]: id });
  if (n > 0) throw ApiError.badRequest(`Cannot delete ${label}. ${n} products are using this ${label}.`);
};

export const categories = makeCrud({
  Model: Category,
  label: 'Category',
  tags: [TAGS.categories, TAGS.products],
  unique: 'name',
  sort: 'name',
  publicRead: true,
  createSchema: nameDescSchema({ image: z.string().optional() }),
  updateSchema: nameDescSchema({ image: z.string().optional() }).partial(),
  beforeDelete: refCount('category', 'category'),
});

export const brands = makeCrud({
  Model: Brand,
  label: 'Brand',
  tags: [TAGS.brands, TAGS.products],
  unique: 'name',
  sort: 'name',
  publicRead: true,
  createSchema: nameDescSchema({ logo: z.string().optional() }),
  updateSchema: nameDescSchema({ logo: z.string().optional() }).partial(),
  beforeDelete: refCount('brand', 'brand'),
});

export const collections = makeCrud({
  Model: Collection,
  label: 'Collection',
  tags: [TAGS.collections],
  unique: 'name',
  sort: 'name',
  publicRead: true,
  populate: { path: 'products', select: 'name price discountedPrice slug' },
});

export const banners = makeCrud({
  Model: Banner,
  label: 'Banner',
  tags: [TAGS.banners],
  sort: 'order',
  buildFilter: (sp) => (sp.get('type') ? { type: sp.get('type') } : {}),
});

export const blogs = makeCrud({
  Model: Blog,
  label: 'Blog post',
  tags: [TAGS.blogs],
  sort: '-createdAt',
  paginated: true,
  defaultLimit: 20,
  normalize: (body, { user }) => ({ ...body, author: body.author || user?.name }),
});

export const coupons = makeCrud({
  Model: Coupon,
  label: 'Coupon',
  tags: [],
  unique: 'code',
  sort: '-createdAt',
  createSchema: couponSchema,
  updateSchema: couponUpdateSchema,
  normalize: (body) => (body.code ? { ...body, code: String(body.code).toUpperCase() } : body),
});
