import type { Metadata } from 'next';
import HeroSlider from '@/components/home/HeroSlider';
import ProductGrid from '@/components/home/ProductGrid';
import HowToPickSection from '@/components/home/HowToPickSection';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import FAQSection from '@/components/home/FAQSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import { getHomeProducts } from '@/lib/data/products';
import { getActiveBanners } from '@/lib/data/content';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import type { Product } from '@/types';

export const metadata: Metadata = { alternates: { canonical: '/' } };
export const revalidate = 300;

const safe = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn();
  } catch (e) {
    console.error('[home]', e);
    return fallback;
  }
};

export default async function HomePage() {
  const [banners, home] = await Promise.all([
    safe(() => getActiveBanners('hero'), [] as any[]),
    safe(() => getHomeProducts(), {} as Record<string, any[]>),
  ]);
  const slides = banners.filter((b) => b.image).map((b) => ({ image: b.image as string, alt: (b.title as string) || 'Scent Studio', link: (b.link as string) || '/shop' }));

  const sections: { key: string; title: string; subtitle: string; link: string; size?: string }[] = [
    { key: 'bundles', title: 'Scent Studio Bundles', subtitle: 'Curated gift sets for every occasion', link: '/shop?filters[tags]=bundle' },
    { key: 'newArrivals100', title: 'New Arrivals of 100ML', subtitle: 'Full-size bottles, freshly landed', link: '/shop?sort=newest&size=100ml', size: '100ml' },
    { key: 'newArrivals', title: 'New Arrival', subtitle: 'Discover the latest additions to our collection', link: '/new-arrivals' },
    { key: 'bestSellers', title: 'Best Seller Perfumes', subtitle: 'Beloved by connoisseurs worldwide', link: '/best-sellers' },
    { key: 'women', title: 'Elegant Perfumes for Women', subtitle: 'Elegant, warm & layered florals', link: '/shop?gender=female' },
    { key: 'men', title: 'Bold Fragrances for Men', subtitle: 'Bold, confident & long-lasting', link: '/shop?gender=male' },
    { key: 'unisex', title: 'Best Unisex Perfumes in Pakistan', subtitle: 'Clean musks, light woods & balanced florals', link: '/shop?gender=unisex' },
  ];

  const orgLd = { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/logo.png` };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      <HeroSlider slides={slides} />
      {sections.map((s) => {
        const products = (home[s.key] || []) as Product[];
        return products.length ? (
          <ProductGrid key={s.key} title={s.title} subtitle={s.subtitle} products={products} preferredSize={s.size} viewAllLink={s.link} />
        ) : null;
      })}
      <HowToPickSection />
      <WhyChooseUs />
      <FAQSection />
      <NewsletterSection />
    </div>
  );
}
