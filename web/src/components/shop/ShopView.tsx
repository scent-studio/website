'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from '@/lib/router';
import PageHeader from '../layout/PageHeader';
import FilterSidebar, { type FilterSidebarValues } from './FilterSidebar';
import ActiveFilters from './ActiveFilters';
import ProductSort from './ProductSort';
import ProductCard from '../home/ProductCard';
import UrlPagination from '../ui/UrlPagination';
import EmptyState from '../ui/EmptyState';
import Button from '../ui/Button';
import { useDebounce } from '@/hooks/useDebounce';
import type { Product } from '@/types';

interface Props {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  sort: string;
  search: string;
}

/** Results are rendered on the server from the URL; this component only edits the URL. */
export default function ShopView({ products, total, page, totalPages, sort, search }: Props) {
  const [params, setParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(search);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const debounced = useDebounce(searchInput, 500);
  const first = useRef(true);

  const update = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const next = new URLSearchParams(params);
      mutate(next);
      next.set('page', '1');
      setParams(next);
    },
    [params, setParams]
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (debounced === (params.get('search') || '')) return;
    update((p) => (debounced ? p.set('search', debounced) : p.delete('search')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const handleApply = (f: FilterSidebarValues) =>
    update((p) => {
      const set = (k: string, v: string | undefined) => (v ? p.set(k, v) : p.delete(k));
      set('gender', f.gender.join(','));
      set('size', f.size.join(','));
      set('minPrice', f.minPrice);
      set('maxPrice', f.maxPrice);
      set('inStock', f.inStock ? 'true' : undefined);
    });

  return (
    <div>
      <PageHeader title="Shop" subtitle="Discover your signature scent from our curated collection" breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Shop' }]} />
      <section className="py-12 bg-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            <FilterSidebar isMobileOpen={mobileFilterOpen} onMobileClose={() => setMobileFilterOpen(false)} onApply={handleApply} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-steel" />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search fragrances..."
                    aria-label="Search fragrances"
                    className="w-full pl-10 pr-4 py-2.5 bg-luxury-white border border-luxury-border text-luxury-charcoal placeholder:text-luxury-steel/40 text-sm outline-none focus:border-luxury-gold/50 transition-colors rounded-lg"
                  />
                </div>
                <Button variant="ghost" size="sm" className="md:hidden flex items-center gap-2" onClick={() => setMobileFilterOpen(true)}>
                  <SlidersHorizontal size={16} /> Filters
                </Button>
                <ProductSort value={sort} onChange={(s) => update((p) => p.set('sort', s))} totalResults={total} />
              </div>

              <ActiveFilters />

              {products.length === 0 ? (
                <EmptyState
                  icon={<Search size={48} />}
                  title="No products found"
                  description="Try adjusting your search or filter criteria."
                  action={{ label: 'Clear Filters', onClick: () => { setSearchInput(''); setParams({}); } }}
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-6 sm:gap-6 mt-8">
                    {products.map((product, idx) => (
                      <ProductCard key={product._id} product={product} index={idx} />
                    ))}
                  </div>
                  <UrlPagination page={page} totalPages={totalPages} className="mt-12" />
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
