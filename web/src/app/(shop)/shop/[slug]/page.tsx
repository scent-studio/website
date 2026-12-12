import { permanentRedirect } from 'next/navigation';

// Product pages live at /product/:slug (the URLs already indexed by search engines).
export default async function ShopSlugRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/product/${slug}`);
}
