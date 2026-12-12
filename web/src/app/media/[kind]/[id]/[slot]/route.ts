import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Banner from '@/models/Banner';
import Category from '@/models/Category';
import Collection from '@/models/Collection';
import Brand from '@/models/Brand';
import Blog from '@/models/Blog';
import Review from '@/models/Review';

export const runtime = 'nodejs';

const IMMUTABLE = 'public, max-age=31536000, s-maxage=31536000, immutable';

async function findRaw(kind: string, id: string, slot: string): Promise<string | null> {
  const idx = /^\d+$/.test(slot) ? parseInt(slot, 10) : -1;
  switch (kind) {
    case 'product': {
      const p: any = await Product.findById(id, slot === 'thumb' ? { thumbnail: 1, images: { $slice: 1 } } : { images: 1 }).lean();
      if (!p) return null;
      if (slot === 'thumb') return p.thumbnail || p.images?.[0] || null;
      return p.images?.[idx] ?? null;
    }
    case 'banner':
      return ((await Banner.findById(id, { image: 1 }).lean()) as any)?.image ?? null;
    case 'category':
      return ((await Category.findById(id, { image: 1 }).lean()) as any)?.image ?? null;
    case 'collection':
      return ((await Collection.findById(id, { image: 1 }).lean()) as any)?.image ?? null;
    case 'brand':
      return ((await Brand.findById(id, { logo: 1 }).lean()) as any)?.logo ?? null;
    case 'blog':
      return ((await Blog.findById(id, { image: 1 }).lean()) as any)?.image ?? null;
    case 'review':
      return ((await Review.findById(id, { images: 1 }).lean()) as any)?.images?.[idx] ?? null;
    default:
      return null;
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ kind: string; id: string; slot: string }> }) {
  const { kind, id, slot } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return new NextResponse('Not found', { status: 404 });

  await connectDB();
  const raw = await findRaw(kind, id, slot);
  if (!raw) return new NextResponse('Not found', { status: 404 });

  // Real URL stored in DB: redirect (the page normally never links here for these).
  if (!raw.startsWith('data:')) {
    return NextResponse.redirect(new URL(raw, _req.url), 308);
  }

  const m = /^data:([\w/+.-]+);base64,(.*)$/s.exec(raw);
  if (!m) return new NextResponse('Invalid image', { status: 422 });

  let buffer: Buffer = Buffer.from(m[2], 'base64');
  let mime = m[1];

  // Re-encode oversized originals once; the CDN then caches the result forever (URL is versioned).
  if (buffer.length > 150_000 && /^image\/(jpeg|png|webp)$/.test(mime)) {
    try {
      buffer = await sharp(buffer).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      mime = 'image/webp';
    } catch {
      /* serve the original */
    }
  }

  return new NextResponse(new Uint8Array(buffer), {
    headers: { 'Content-Type': mime, 'Cache-Control': IMMUTABLE, 'Content-Length': String(buffer.length) },
  });
}
