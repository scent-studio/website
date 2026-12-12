'use client';

import { useEffect, useState } from 'react';
import SectionTitle from '../ui/SectionTitle';
import ProductCard from '../home/ProductCard';
import type { Product } from '@/types';

const KEY = 'recentlyViewed';

/** Stores a light copy of each viewed product locally and shows the others (no extra API calls). */
export default function RecentlyViewed({ product }: { product: Product }) {
  const [others, setOthers] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const stored: Product[] = JSON.parse(localStorage.getItem(KEY) || '[]');
      const light = { _id: product._id, name: product.name, slug: product.slug, images: product.images?.slice(0, 1), price: product.price, discount: product.discount, discountedPrice: product.discountedPrice, sizes: product.sizes, rating: product.rating, numReviews: product.numReviews, brand: product.brand } as Product;
      const rest = stored.filter((p) => p?._id && p._id !== product._id);
      setOthers(rest.slice(0, 4));
      localStorage.setItem(KEY, JSON.stringify([light, ...rest].slice(0, 8)));
    } catch {
      localStorage.removeItem(KEY);
    }
  }, [product]);

  if (!others.length) return null;
  return (
    <div className="mb-16">
      <SectionTitle title="Recently Viewed" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-5 mt-8">
        {others.map((p, idx) => (
          <ProductCard key={p._id} product={p} index={idx} />
        ))}
      </div>
    </div>
  );
}
