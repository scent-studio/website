'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import SectionTitle from '../ui/SectionTitle';
import Loader from '../ui/Loader';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import { reviewService } from '@/services/reviewService';
import { useAuth } from '@/hooks/useAuth';
import { Link } from '@/lib/router';
import type { Review } from '@/types';

/** Loaded on the client after the page paints: reviews are not needed for first render. */
export default function ProductReviews({ productId }: { productId: string }) {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await reviewService.getProductReviews(productId, { limit: 10 });
      setReviews(res.data as Review[]);
    } catch {
      /* leave empty */
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mb-16">
      <SectionTitle title="Customer Reviews" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          {loading ? (
            <Loader text="Loading reviews..." />
          ) : reviews.length === 0 ? (
            <p className="text-luxury-steel">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <ReviewCard
                key={review._id}
                name={(review.user as any)?.name || 'Anonymous'}
                rating={review.rating}
                date={review.createdAt}
                comment={review.comment}
                isVerified
                helpfulCount={0}
              />
            ))
          )}
        </div>
        <div className="bg-luxury-white rounded-xl shadow-soft p-6">
          {isAuthenticated ? (
            <ReviewForm
              onSubmit={async (data) => {
                try {
                  await reviewService.createReview({ product: productId, ...data });
                  toast.success('Thanks! Your review will appear once approved.');
                  await load();
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || 'Failed to submit review');
                }
              }}
            />
          ) : (
            <p className="text-luxury-steel text-sm">
              <Link to="/login" className="text-luxury-gold-dark underline">
                Sign in
              </Link>{' '}
              to write a review.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
