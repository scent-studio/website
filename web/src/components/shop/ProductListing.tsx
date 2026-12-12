import PageHeader from '../layout/PageHeader';
import ProductCard from '../home/ProductCard';
import EmptyState from '../ui/EmptyState';
import UrlPagination from '../ui/UrlPagination';
import type { Product } from '@/types';

interface Props {
  title: string;
  subtitle?: string;
  breadcrumbs: { label: string; path?: string }[];
  products: Product[];
  page?: number;
  totalPages?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}

/** Server-rendered grid page (new arrivals, best sellers, offers, category...). */
export default function ProductListing({ title, subtitle, breadcrumbs, products, page = 1, totalPages = 1, emptyTitle = 'No products found', emptyDescription }: Props) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />
      <section className="py-16 bg-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length === 0 ? (
            <EmptyState title={emptyTitle} description={emptyDescription} />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-6">
                {products.map((product, idx) => (
                  <ProductCard key={product._id} product={product} index={idx} />
                ))}
              </div>
              <UrlPagination page={page} totalPages={totalPages} className="mt-12" />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
