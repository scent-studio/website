import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Home, ChevronRight } from 'lucide-react';
import { Link } from '@/lib/router';
import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo from '@/components/product/ProductInfo';
import NotesPyramid from '@/components/product/NotesPyramid';
import ProductTabs from '@/components/product/ProductTabs';
import ProductReviews from '@/components/product/ProductReviews';
import RecentlyViewed from '@/components/product/RecentlyViewed';
import ProductCard from '@/components/home/ProductCard';
import SectionTitle from '@/components/ui/SectionTitle';
import { getAllProductSlugs, getProductBySlug, getRelatedProducts } from '@/lib/data/products';
import { SITE_URL } from '@/lib/site';
import { getDisplayPrice } from '@/lib/utils';
import type { Product } from '@/types';

export async function generateStaticParams() {
  try {
    return (await getAllProductSlugs()).map((p) => ({ slug: p.slug }));
  } catch {
    return []; // no DB at build time: pages are generated on first request instead
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProductBySlug(slug)) as Product | null;
  if (!product) return { title: 'Product not found' };
  const description = product.metaDescription || product.shortDescription || product.description.slice(0, 160);
  return {
    title: product.metaTitle || product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.name, description, type: 'website', images: product.images?.[0] ? [{ url: product.images[0] }] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = (await getProductBySlug(slug)) as Product | null;
  if (!product) notFound();
  const related = ((await getRelatedProducts(product._id)) as Product[]) || [];
  const brandName = product.brand && typeof product.brand === 'object' ? (product.brand as any)?.name : undefined;
  const { price } = getDisplayPrice(product);
  const abs = (u: string) => (u.startsWith('http') ? u : `${SITE_URL}${u}`);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.description.slice(0, 300),
    image: product.images?.map(abs),
    sku: product.sizes?.[0]?.sku,
    brand: brandName ? { '@type': 'Brand', name: brandName } : undefined,
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'PKR',
      price: Math.round(price),
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    ...(product.numReviews > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.numReviews } } : {}),
  };

  return (
    <div className="bg-luxury-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex items-center gap-1.5 text-sm mb-8" aria-label="Breadcrumb">
          <Link to="/" className="text-luxury-steel hover:text-luxury-gold transition-colors" aria-label="Home">
            <Home size={14} />
          </Link>
          <ChevronRight size={12} className="text-luxury-steel/40" />
          <Link to="/shop" className="text-luxury-steel hover:text-luxury-gold transition-colors">Shop</Link>
          {brandName && (
            <>
              <ChevronRight size={12} className="text-luxury-steel/40" />
              <span className="text-luxury-steel">{brandName}</span>
            </>
          )}
          <ChevronRight size={12} className="text-luxury-steel/40" />
          <span className="text-luxury-gold-dark">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
          <ProductGallery images={product.images} productName={product.name} />
          <ProductInfo product={product} />
        </div>

        <div className="mb-16">
          <NotesPyramid top={product.topNotes} heart={product.middleNotes} base={product.baseNotes} />
        </div>
        <div className="mb-16">
          <ProductTabs description={product.description} />
        </div>

        <ProductReviews productId={product._id} />

        {related.length > 0 && (
          <div className="mb-16">
            <SectionTitle title="You May Also Like" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-5 mt-8">
              {related.map((p, idx) => (
                <ProductCard key={p._id} product={p} index={idx} />
              ))}
            </div>
          </div>
        )}

        <RecentlyViewed product={product} />
      </div>
    </div>
  );
}
